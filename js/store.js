/**
 * Trip App - localStorage persistence layer.
 *
 * Works in the browser (exposes window.TripStore) and in Node
 * (module.exports) so the persistence logic can be unit tested.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TripStore = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var STORAGE_KEY = 'tripApp.trips.v1';

  function createStore(storage, options) {
    storage = storage || (typeof window !== 'undefined' ? window.localStorage : null);
    options = options || {};
    var key = options.key || STORAGE_KEY;

    function readAll() {
      if (!storage) return [];
      var raw;
      try {
        raw = storage.getItem(key);
      } catch (err) {
        return [];
      }
      if (!raw) return [];
      try {
        var parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch (err) {
        return [];
      }
    }

    function writeAll(trips) {
      if (!storage) return false;
      try {
        storage.setItem(key, JSON.stringify(trips));
        return true;
      } catch (err) {
        return false;
      }
    }

    function generateId() {
      if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
      }
      return 'trip-' + Date.now().toString(36) + '-' +
        Math.random().toString(36).slice(2, 10);
    }

    function normalize(raw) {
      var now = new Date().toISOString();
      return {
        id: raw.id || generateId(),
        title: String(raw.title || '').trim(),
        destination: String(raw.destination || '').trim(),
        startDate: raw.startDate || '',
        endDate: raw.endDate || '',
        status: ['planning', 'active', 'completed'].indexOf(raw.status) > -1
          ? raw.status
          : 'planning',
        description: String(raw.description || '').trim(),
        createdAt: raw.createdAt || now,
        updatedAt: now
      };
    }

    function validate(input) {
      var errors = {};
      var title = String((input && input.title) || '').trim();
      if (!title) {
        errors.title = 'Trip title is required.';
      }
      var start = (input && input.startDate) || '';
      var end = (input && input.endDate) || '';
      if (start && end && end < start) {
        errors.dates = 'End date must be on or after the start date.';
      }
      return errors;
    }

    function getAll() {
      return readAll();
    }

    function add(input) {
      var errors = validate(input);
      if (Object.keys(errors).length > 0) {
        return { ok: false, errors: errors };
      }
      var trips = readAll();
      var trip = normalize(input);
      trips.unshift(trip);
      if (!writeAll(trips)) {
        return { ok: false, errors: { storage: 'Could not save trip on this device.' } };
      }
      return { ok: true, trip: trip, trips: trips };
    }

    function remove(id) {
      var trips = readAll();
      var next = trips.filter(function (trip) { return trip.id !== id; });
      if (next.length === trips.length) {
        return { ok: false, trips: trips };
      }
      var saved = writeAll(next);
      return { ok: saved, trips: next };
    }

    function clear() {
      if (!storage) return false;
      try {
        storage.removeItem(key);
        return true;
      } catch (err) {
        return false;
      }
    }

    return {
      key: key,
      getAll: getAll,
      add: add,
      remove: remove,
      clear: clear,
      validate: validate
    };
  }

  var defaultStore = createStore();

  return {
    STORAGE_KEY: STORAGE_KEY,
    createStore: createStore,
    getAll: defaultStore.getAll,
    add: defaultStore.add,
    remove: defaultStore.remove,
    clear: defaultStore.clear,
    validate: defaultStore.validate
  };
});
