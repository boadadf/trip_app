/**
 * Trip App - UI logic (plain JavaScript, no dependencies).
 */
(function () {
  'use strict';

  var store = window.TripStore;

  var elements = {};
  var toastTimer = null;

  function $(id) {
    return document.getElementById(id);
  }

  function cacheElements() {
    elements.newTripBtn = $('new-trip-btn');
    elements.heroNewTripBtn = $('hero-new-trip-btn');
    elements.emptyNewTripBtn = $('empty-new-trip-btn');
    elements.emptyState = $('empty-state');
    elements.tripList = $('trip-list');
    elements.tripModal = $('trip-modal');
    elements.tripForm = $('trip-form');
    elements.tripTitle = $('trip-title');
    elements.tripDestination = $('trip-destination');
    elements.tripStart = $('trip-start');
    elements.tripEnd = $('trip-end');
    elements.tripStatus = $('trip-status');
    elements.tripDescription = $('trip-description');
    elements.titleError = $('title-error');
    elements.dateError = $('date-error');
    elements.statTotal = $('stat-total');
    elements.statUpcoming = $('stat-upcoming');
    elements.statActive = $('stat-active');
    elements.toast = $('toast');
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(dateString) {
    if (!dateString) return '';
    var parts = dateString.split('-');
    if (parts.length !== 3) return dateString;
    var date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  }

  function formatDateRange(start, end) {
    if (start && end) {
      return formatDate(start) + ' – ' + formatDate(end);
    }
    if (start) return 'From ' + formatDate(start);
    if (end) return 'Until ' + formatDate(end);
    return '';
  }

  function statusLabel(status) {
    var labels = { planning: 'Planning', active: 'Active', completed: 'Completed' };
    return labels[status] || 'Planning';
  }

  function isUpcoming(trip) {
    if (!trip.startDate) return false;
    var today = new Date();
    var todayStr = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0')
    ].join('-');
    return trip.startDate >= todayStr && trip.status !== 'completed';
  }

  function showToast(message) {
    if (!elements.toast) return;
    elements.toast.textContent = message;
    elements.toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      elements.toast.hidden = true;
    }, 2500);
  }

  function openModal() {
    elements.tripModal.hidden = false;
    document.body.classList.add('modal-open');
    elements.tripForm.reset();
    clearErrors();
    elements.tripTitle.focus();
  }

  function closeModal() {
    elements.tripModal.hidden = true;
    document.body.classList.remove('modal-open');
  }

  function clearErrors() {
    elements.titleError.hidden = true;
    elements.titleError.textContent = '';
    elements.dateError.hidden = true;
    elements.dateError.textContent = '';
    elements.tripTitle.classList.remove('input-error');
  }

  function showErrors(errors) {
    if (errors.title) {
      elements.titleError.textContent = errors.title;
      elements.titleError.hidden = false;
      elements.tripTitle.classList.add('input-error');
    }
    if (errors.dates) {
      elements.dateError.textContent = errors.dates;
      elements.dateError.hidden = false;
    }
    if (errors.storage) {
      showToast(errors.storage);
    }
  }

  function buildTripCard(trip) {
    var li = document.createElement('li');
    li.className = 'trip-card';
    li.dataset.tripId = trip.id;

    var range = formatDateRange(trip.startDate, trip.endDate);
    var metaParts = [];
    if (trip.destination) metaParts.push('📍 ' + escapeHtml(trip.destination));
    if (range) metaParts.push('🗓️ ' + escapeHtml(range));

    li.innerHTML =
      '<div class="trip-card-header">' +
        '<h3 class="trip-title">' + escapeHtml(trip.title) + '</h3>' +
        '<span class="status-badge status-' + escapeHtml(trip.status) + '">' +
          escapeHtml(statusLabel(trip.status)) +
        '</span>' +
      '</div>' +
      (metaParts.length
        ? '<p class="trip-meta">' + metaParts.join(' &middot; ') + '</p>'
        : '') +
      (trip.description
        ? '<p class="trip-description">' + escapeHtml(trip.description) + '</p>'
        : '') +
      '<div class="trip-card-actions">' +
        '<button type="button" class="btn btn-danger btn-sm" data-delete-id="' +
          escapeHtml(trip.id) + '">Delete</button>' +
      '</div>';

    return li;
  }

  function render() {
    var trips = store.getAll();

    elements.statTotal.textContent = String(trips.length);
    elements.statUpcoming.textContent = String(trips.filter(isUpcoming).length);
    elements.statActive.textContent = String(trips.filter(function (trip) {
      return trip.status === 'active';
    }).length);

    elements.tripList.innerHTML = '';

    if (trips.length === 0) {
      elements.emptyState.hidden = false;
      elements.tripList.hidden = true;
      return;
    }

    elements.emptyState.hidden = true;
    elements.tripList.hidden = false;

    var fragment = document.createDocumentFragment();
    trips.forEach(function (trip) {
      fragment.appendChild(buildTripCard(trip));
    });
    elements.tripList.appendChild(fragment);
  }

  function handleSubmit(event) {
    event.preventDefault();
    clearErrors();

    var input = {
      title: elements.tripTitle.value,
      destination: elements.tripDestination.value,
      startDate: elements.tripStart.value,
      endDate: elements.tripEnd.value,
      status: elements.tripStatus.value,
      description: elements.tripDescription.value
    };

    var result = store.add(input);
    if (!result.ok) {
      showErrors(result.errors || {});
      return;
    }

    closeModal();
    render();
    showToast('Trip saved');
  }

  function handleTripListClick(event) {
    var button = event.target.closest('[data-delete-id]');
    if (!button) return;
    var id = button.getAttribute('data-delete-id');
    if (!window.confirm('Delete this trip?')) return;
    var result = store.remove(id);
    if (result.ok) {
      render();
      showToast('Trip deleted');
    } else {
      showToast('Could not delete trip');
    }
  }

  function bindEvents() {
    elements.newTripBtn.addEventListener('click', openModal);
    elements.heroNewTripBtn.addEventListener('click', openModal);
    elements.emptyNewTripBtn.addEventListener('click', openModal);

    elements.tripForm.addEventListener('submit', handleSubmit);
    elements.tripList.addEventListener('click', handleTripListClick);

    elements.tripModal.addEventListener('click', function (event) {
      if (event.target.closest('[data-close-modal]')) {
        closeModal();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !elements.tripModal.hidden) {
        closeModal();
      }
    });
  }

  function init() {
    cacheElements();
    bindEvents();
    render();
  }

  // Expose a small API for debugging/tests.
  window.TripApp = {
    init: init,
    render: render,
    openModal: openModal,
    closeModal: closeModal
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
