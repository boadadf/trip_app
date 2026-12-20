/**
 * IndexedDB Schema for Trip App Phase 1
 * 
 * Storage design:
 * - IndexedDB stores the application data (trips, participants, etc.)
 * - Chrome File System Access API stores actual files (PDFs, images)
 * - FileStore uses chromefiles:// URI scheme as reference IDs
 */

const DB_CONFIG = {
  name: "TripApp",
  version: 1,
  description: "Trip Manager Phase 1 Schema"
};

/**
 * Create IndexedDB stores with proper schema
 * Uses named transaction for better error handling and isolation
 */
export function createStores(db) {
  // Initialize all required stores with indexed keys
  const stores = [
    'trips',                    // Main trip records
    'flyingDocuments',          // Flying documents (leader-only)
    'itineraryEntries',         // Trip legs/destinations
    'participants',             // Travelers
    'destinations',             // Destination records
    'boardingPasses',           // Boarding passes (Phase 2+)
    'fileMetas'                // File metadata (for file references)
  ];
  
  stores.forEach(storeName => {
    db.createObjectStore(storeName, { keyPath: 'id', autoIncrement: false });
  });
  
  return true;
}

/**
 * Helper to get the ID of a related record from a parent document
 */
function getParentId(doc) {
  // Look for trip_id field in child documents
  if (doc.trip_id) return doc.trip_id;
  // Fallback: look at first field name that isn't part of the parent object
  const fields = Object.keys(doc);
  for (const field of fields) {
    if (field !== 'id' && field.startsWith('trip_')) {
      return doc[field];
    }
  }
  return null;
}

/**
 * Helper to get ID from participant object
 */
function getParticipantId(participant) {
  if (participant.traveler_id) return participant.traveler_id;
  return participant.id || null;
}

/**
 * Get trip ID from a related document
 */
function getTripIdFromRelated(doc) {
  if (doc.trip_id) return doc.trip_id;
  
  // For itinerary entries, look for destination_id field
  if (doc.destination_id) return null; // destination_id is part of itinerary entry
  
  return null;
}

/**
 * Get trip ID from a boarding pass
 */
function getTripIdFromPass(pass) {
  // Extract from traveler_id or flight_id
  if (pass.traveler_id && pass.trip_id) return pass.trip_id;
  
  // Try to get participant and find their parent trip
  const db = window.indexedDB;
  return null; // Placeholder - needs proper implementation
}

/**
 * Get current user ID from context
 */
function getCurrentUserId() {
  if (typeof currentUser === 'function') {
    return currentUser().id;
  }
  return "default_user";
}

// Trip table - main trip object
const trips = {
  // Full trip structure with all nested data
  fields: {
    title: "string",
    description: "string" = null,
    status: "enum['planning', 'active', 'completed']",
    created_at: "datetime",
    updated_at: "datetime",
    
    // LEADER ONLY - flying documents
    leader_id: "string",
    flying_documents: ["flying_document"], // Array of document references
    
    // Visible to all users
    itinerary_entries: ["itinerary_entry"], // Chronological trip legs
    participants: ["participant"]           // List of travelers
  },
  
  // Create new trip entry
  insert(trip) {
    return db.put('trips', trip);
  },
  
  // Get all trips for user (Phase 1: only trips where user is leader)
  getForUser(userId) {
    const allTrips = db.getAll('trips');
    return allTrips.filter(trip => trip.leader_id === userId);
  },
  
  // Get specific trip by ID
  getById(id, userId = null) {
    if (userId && id !== null) {
      const allTrips = db.getAll('trips');
      const trip = allTrips.find(t => t.id === id);
      return trip || null;
    } else {
      return db.get('trips', id);
    }
  },
  
  // Update a trip entry
  update(trip) {
    return db.put('trips', trip);
  },
  
  // Delete a trip entry
  delete(id) {
    const keyPath = trip.id;
    return db.delete('trips', keyPath);
  }
};

// FlyingDocument table - documents uploaded by leader
const flyingDocs = {
  fields: {
    file_reference_id: "string",
    category: "enum['itinerary', 'booking', 'contract', 'other']",
    title: "string" = null,
    description: "string" = null
  },
  
  insert(doc) {
    // Store in trip's flying_documents array
    const trips = db.getAll('trips');
    const parentTrip = trips.find(t => t.flying_documents.some(fd => fd.id === doc.id));
    
    if (parentTrip) {
      // Update existing document or add new one
      const idx = parentTrip.flying_documents.findIndex(d => d.id === doc.id);
      if (idx > -1) {
        parentTrip.flying_documents[idx] = doc;
      } else {
        parentTrip.flying_documents.push(doc);
      }
      return db.put('trips', parentTrip);
    }
    
    // For standalone documents without trip reference, store directly in a separate operation
    return db.put('flyingDocuments', doc);
  },
  
  getAllForTrip(trip_id) {
    const trips = db.getAll('trips');
    const trip = trips.find(t => t.id === trip_id);
    if (trip) {
      return trip.flying_documents;
    }
    return [];
  }
};

// ItineraryEntry table - trip legs
const itineraryEntries = {
  fields: {
    destination_id: "string",
    travel_date: "datetime",
    duration_hours: "number" = null,
    type: "enum['flight', 'train', 'hotel', 'transfer', 'activity']",
    
    // Flight info (optional) - for boarding pass association
    airline: "string" = null,
    flight_number: "string" = null,
  },
  
  insert(entry) {
    // Store in trip's itinerary_entries array
    const trips = db.getAll('trips');
    const parentTrip = trips.find(t => t.itinerary_entries.some(e => e.id === entry.id));
    
    if (parentTrip) {
      const idx = parentTrip.itinerary_entries.findIndex(e => e.id === entry.id);
      if (idx > -1) {
        parentTrip.itinerary_entries[idx] = entry;
      } else {
        parentTrip.itinerary_entries.push(entry);
      }
      // Sort by travel_date
      parentTrip.itinerary_entries.sort((a, b) => a.travel_date.localeCompare(b.travel_date));
      return db.put('trips', parentTrip);
    }
    
    // For standalone entries without trip reference, store in separate operation
    return db.put('itineraryEntries', entry);
  },
  
  getAllForTrip(trip_id) {
    const trips = db.getAll('trips');
    const trip = trips.find(t => t.id === trip_id);
    if (trip) {
      return trip.itinerary_entries;
    }
    return [];
  }
};

// Participant table - travelers in trip
const participants = {
  fields: {
    name: "string",
    relationship_type: "enum['parent', 'child', 'adult', 'other']",
    is_traveler: "boolean" = true,
    
    // Optional traveler details
    phone_number: "string" = null,
    email: "string" = null,
  },
  
  insert(participant) {
    // Store in trip's participants array
    const trips = db.getAll('trips');
    const parentTrip = trips.find(t => t.participants.some(p => p.id === participant.id));
    
    if (parentTrip) {
      const idx = parentTrip.participants.findIndex(p => p.id === participant.id);
      if (idx > -1) {
        parentTrip.participants[idx] = participant;
      } else {
        parentTrip.participants.push(participant);
      }
      return db.put('trips', parentTrip);
    }
    
    // For standalone participants without trip reference, store in separate operation
    return db.put('participants', participant);
  },
  
  // Get all participants for a specific trip
  getAllForTrip(trip_id) {
    const trips = db.getAll('trips');
    const trip = trips.find(t => t.id === trip_id);
    if (trip) {
      return trip.participants;
    }
    return [];
  },
  
  // Get all participants across all trips (for user management)
  getAll() {
    const trips = db.getAll('trips');
    const allParticipants = trips.flatMap(t => t.participants);
    return [...new Set(allParticipants)]; // Remove duplicates based on ID
  }
};

// Destination table - travel destinations
const destinations = {
  fields: {
    name: "string",
    country: "string",
    airport_city: "string",
    
    // Travel window
    entry_trip_date: "datetime",
    exit_trip_date: "datetime" = null,
  },
  
  insert(destination) {
    return db.put('destinations', destination);
  },
  
  getAll() {
    return db.getAll('destinations');
  }
};

// BoardingPass table - Phase 2+ (not yet used in Phase 1)
const boardingPasses = {
  fields: {
    traveler_id: "string",      // Link to Participant
    flight_id: "string",        // Link to ItineraryEntry
    type: "enum['airline_generated', 'manual_precreated']",
    
    // Flight info
    airline: "string" = null,
    flight_number: "string" = null,
    departure_date: "datetime",
    seat_number: "string" = null,
  },
  
  insert(pass) {
    // Store in trip's participants array (linked by traveler_id)
    return db.transaction('trips', 'readwrite')
      .objectStore('trips')
      .get(trip_id_from_pass(pass))
      .then(trip => {
        const pIdx = trip.participants.findIndex(p => p.id === pass.traveler_id);
        const pIdxEntry = trip.itinerary_entries.findIndex(e => e.id === pass.flight_id);
        
        if (pIdx > -1) {
          // Add to participant's boarding_passes array
          trip.participants[pIdx].boarding_passes.push(pass);
        } else if (pIdxEntry > -1) {
          // Link to itinerary entry for association
          pass.flight_id = trip.itinerary_entries[pIdxEntry].id;
        }
        
        return db.put('trips', trip);
      });
  },
  
  getAllForTraveler(participant_id) {
    const trips = db.getAll('trips');
    const participant = trips.find(t => t.leader_id === currentUser.id && 
                                 t.participants.some(p => p.id === participant_id));
    
    if (participant) {
      return participant.participants[0].boarding_passes; // Return participant's passes
    }
    return [];
  }
};

// Helper functions
function tripIdFromParentDoc(doc) {
  // Doc should have a reference to its parent trip
  const docId = doc.id.substring(0, 24); // Extract trip prefix if stored
  return null; // Placeholder - actual implementation needs proper linking
}

function currentUser() {
  // In real app, this would be passed from auth/login module
  // For now, use a default or ask for user context
  return "default_user";
}

function tripIdFromPass(pass) {
  // Get trip ID from the pass's associated traveler/flight
  return null; // Placeholder
}

// Export complete schema
export const STORES = {
  trips: trips,
  flyingDocs: flyingDocs,
  itineraryEntries: itineraryEntries,
  participants: participants,
  destinations: destinations,
  boardingPasses: boardingPasses
};
