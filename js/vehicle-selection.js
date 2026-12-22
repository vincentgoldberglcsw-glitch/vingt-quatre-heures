// Le Mans builds rivals and the entire title grid synchronously. Alameda only
// builds the selected car here (traffic loads its own models separately).
import {carWaits, loadCar} from './offroad/dress.js';

export function vehicleSelection(game, freeDrive, apply, onError, startButton) {
  let pending = null;
  const startLabel = startButton?.textContent;

  function setLoading(loading) {
    game.ready = !loading;
    if (!startButton) return;
    startButton.disabled = loading;
    startButton.textContent = loading ? 'LOADING CAR…' : startLabel;
  }

  function prepare(model, group) {
    const missing = (freeDrive ? [model] : group).filter(carWaits);
    return missing.length ? Promise.all(missing.map(loadCar)) : null;
  }

  // Keep the previous class, paint and grid intact until the new one is ready.
  // An intervening choice supersedes a slow download, even within the same class.
  function pick(model, group) {
    if (game.state !== 'title' || !group.includes(model) || (!game.ready && !pending)) return;
    const request = {model, group};
    pending = request;
    const loading = prepare(model, group);
    function finish(error) {
      if (pending !== request) return;
      pending = null;
      if (!game.ready) setLoading(false);
      if (game.state !== 'title') return;
      if (error) onError(error);
      else apply(model, group);
    }
    if (!loading) return finish();
    setLoading(true);
    loading.then(() => finish(), finish);
  }

  return {prepare, pick, get pending() { return pending; }};
}
