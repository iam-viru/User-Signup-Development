import { store } from './state/appStore';
import { loadFlowState } from './utils/storage';
import { initRouter } from './router';

// Rehydrate persisted state (handles page refresh mid-flow)
const persisted = loadFlowState();
if (persisted) {
  store.setState({
    step: persisted.step,
    signupData: persisted.signupData,
    verifiedEmail: persisted.verifiedEmail,
    selectedDid: persisted.selectedDid,
    reservation: persisted.reservation,
    sessionId: persisted.sessionId,
  });
}

initRouter();
