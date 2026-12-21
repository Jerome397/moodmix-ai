import pytest
from backend import agent
from backend.schemas import PlaylistRequest, Plan, PlannedTrack


def brief():
    return agent.Brief(summary='Gentle jazz', preferences=PlaylistRequest(genre='jazz', duration_minutes=10),
                       phases=[agent.Phase(name='Opening', minutes=4, energy=.3), agent.Phase(name='Build', minutes=6, energy=.6)])


def test_agent_validates_repairs_and_reviews(monkeypatch):
    calls = []
    def ask(model, system, payload):
        calls.append(payload)
        if model == agent.Brief:
            return brief()
        if len(calls) == 2:
            return agent.Action(action='validate_playlist', critique='Initial attempt', playlist=Plan(title='Bad', tracks=[PlannedTrack(track_id='invented', explanation='No')]))
        if len(calls) == 3:
            assert payload['tool_feedback']['valid'] is False
            return agent.Action(action='validate_playlist', critique='Correct the invalid IDs', playlist=Plan.model_validate(calls[1]['tool_feedback']['seed_playlist']))
        assert payload['tool_feedback']['valid'] is True
        return agent.Action(action='finish', critique='The validated mix fits the metadata preferences.')
    monkeypatch.setattr(agent, 'ask', ask)
    result = agent.create_mix('10 minutes of jazz')
    assert result['method'] == 'agent' and result['critique_completed']
    assert result['provider_calls'] == 4
    assert result['events'][1]['valid'] is False
    assert all(t['track_id'] != 'invented' for t in result['tracks'])
    calls.clear()
    agent.create_mix('Keep this but make the beginning gentler', result)
    assert calls[0]['previous_mix']['tracks'] == result['tracks']


def test_agent_bounds_calls_and_labels_fallback(monkeypatch):
    count = 0
    def ask(model, system, payload):
        nonlocal count
        count += 1
        if model == agent.Brief:
            return brief()
        return agent.Action(action='finish', critique='Cannot finish without validation.')
    monkeypatch.setattr(agent, 'ask', ask)
    result = agent.create_mix('Jazz please')
    assert count == 5 and result['provider_calls'] == 5
    assert result['method'] == 'baseline_fallback'
    assert not result['critique_completed']


def test_agent_rejects_invalid_phase_budgets(monkeypatch):
    item = brief()
    item.phases[0].minutes = 3
    monkeypatch.setattr(agent, 'ask', lambda *args: item)
    with pytest.raises(ValueError, match='phase budgets'):
        agent.create_mix('Jazz please')


def test_agent_explicit_fitting_tool(monkeypatch):
    def ask(model, system, payload):
        if model == agent.Brief:
            return brief()
        if payload['validated_playlist']:
            return agent.Action(action='finish', critique='Reviewed the fitted result.')
        seed = Plan.model_validate(payload['valid_seed'])
        return agent.Action(action='fit_playlist', critique='Fit my preferred opening track.', playlist=Plan(title='Fitted mix', tracks=seed.tracks[:1]))
    monkeypatch.setattr(agent, 'ask', ask)
    result = agent.create_mix('Jazz please')
    assert result['method'] == 'agent' and result['critique_completed']
    assert any(e['tool'] == 'fit_playlist' and e['valid'] for e in result['events'])
    assert result['duration_seconds'] >= 540


def test_studio_keeps_last_mix_on_failure(monkeypatch):
    from pathlib import Path
    from streamlit.testing.v1 import AppTest
    from backend.generation import ProviderFailure
    monkeypatch.setattr(agent, 'create_mix', lambda *args: (_ for _ in ()).throw(ProviderFailure('Quota reached')))
    ui = AppTest.from_file(Path(__file__).resolve().parents[1] / 'app/agent_app.py', default_timeout=20).run()
    ui.chat_input[0].set_value('Jazz please').run()
    assert not ui.exception
    assert ui.error[0].value == 'Quota reached'
    assert ui.session_state['studio_failed_request']['message'] == 'Jazz please'


def test_studio_retry_preserves_context_and_does_not_retry_on_rerun(monkeypatch):
    from pathlib import Path
    from streamlit.testing.v1 import AppTest
    from backend.generation import ProviderFailure
    from backend.catalog import load_catalog
    from backend.recommendation import baseline, retrieve
    request = brief().preferences
    candidates = retrieve(load_catalog(), request)
    plan = baseline(candidates, request)
    lookup = {t.track_id: t for t in candidates}
    mix = {'brief': brief().model_dump(), 'plan': plan.model_dump(), 'tracks': [lookup[t.track_id].model_dump() for t in plan.tracks],
           'method': 'agent', 'provider_calls': 3, 'duration_seconds': 600, 'critique_completed': True, 'critique': 'Reviewed', 'events': []}
    calls = []
    def create(message, previous, audio):
        calls.append((message, previous, audio))
        if len(calls) == 1:
            raise ProviderFailure('Gemini is temporarily unavailable (HTTP 503).')
        return mix
    monkeypatch.setattr(agent, 'create_mix', create)
    ui = AppTest.from_file(Path(__file__).resolve().parents[1] / 'app/agent_app.py', default_timeout=20).run()
    ui.session_state['studio_mix'] = mix
    ui.chat_input[0].set_value('Make it calmer').run()
    assert not ui.exception and len(calls) == 1
    assert ui.session_state['studio_mix'] == mix
    ui.run()
    assert len(calls) == 1  # No request just for rendering the error state.
    next(b for b in ui.button if b.label == 'Try again').click().run()
    assert not ui.exception and len(calls) == 2
    assert calls[0] == calls[1]
    assert len(ui.session_state['studio_chat']) == 2
    assert 'studio_failed_request' not in ui.session_state


def test_agent_503_is_sanitized_and_does_not_retry(monkeypatch):
    import httpx
    from backend.generation import Settings, ProviderFailure
    monkeypatch.setattr(agent, 'Settings', lambda: Settings(_env_file=None, gemini_api_key='test-secret'))
    calls = []
    def post(self, url, **kwargs):
        calls.append(url)
        return httpx.Response(503, request=httpx.Request('POST', url), text='private provider detail')
    monkeypatch.setattr(httpx.Client, 'post', post)
    with pytest.raises(ProviderFailure, match='temporarily busy') as error:
        agent.ask(agent.Brief, 'test', {})
    assert len(calls) == 1
    assert 'private provider detail' not in str(error.value)
    assert 'test-secret' not in str(error.value)
