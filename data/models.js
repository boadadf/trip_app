/**
 * Trip App Data Models
 * IndexedDB schema for Phase 1: Foundation & Trip Manager
 */

// ============ TRIP MODEL ============
const TripModel = {
  // Full trip object with all fields
  Trip: {
    id: "string",           // auto-generated UUID
    title: "string",        // e.g., "Summer Family Vacation"
    description: "string",  // Optional trip description
    created_at: "datetime", // ISO timestamp
    updated_at: "datetime", // ISO timestamp
    
    // Trip metadata (visible to all users)
    status: "enum['planning', 'active', 'completed']" = "planning",
    
    // Flying documents - LEADER ONLY VISIBLE
    leader_id: "string",         // ID of trip leader
    flying_documents: [] {       // Array of document references (PDF/images)
      id: "string",              // UUID per document entry
      file_reference_id: "string", // Link to FileStore for actual storage
      category: "enum['itinerary', 'booking', 'contract', 'other']",
      title: "string",           // Document title
      description: "string"     // Optional notes
    },
    
    // Itinerary entries - linked trip legs (visible to all)
    itinerary_entries: [] {     // Chronological list of trip legs
      id: "string",             // UUID per entry
      destination_id: "string", // Link to Destination table
      travel_date: "datetime",  // Date of this leg
      duration_hours: "number", // Duration in hours
      
      // Optional flight info for boarding pass association (if provided)
      airline: "string" = null,
      flight_number: "string" = null,
      
      type: "enum['flight', 'train', 'hotel', 'transfer', 'activity']",
    },
    
    participants: [] {          // List of participants for this trip (visible to all)
      id: "string",             // Link to Participant table
      name: "string",
      relationship_type: "enum['parent', 'child', 'adult', 'other']" = "adult",
      
      // Boarding passes associated with this participant (Phase 2+)
      boarding_passes: [] {     // Each passenger's boarding pass
        id: "string",           // UUID per pass
        type: "enum['airline_generated', 'manual_precreated']",
        file_reference_id: "string", // Link to FileStore
        airline: "string" = null,
        flight_number: "string" = null,
        departure_date: "datetime",
        seat_number: "string" = null,
      },
    }
  },

  // Full document object (for flying documents)
  FlyingDocument: {
    id: "string",
    file_reference_id: "string",
    category: "enum['itinerary', 'booking', 'contract', 'other']",
    title: "string",
    description: "string" = null,
  },

  // Full participant object (linked from Trip)
  Participant: {
    id: "string",              // Unique ID per person
    trip_id: "string",         // Link to parent Trip table
    name: "string",
    relationship_type: "enum['parent', 'child', 'adult', 'other']",
    
    // Optional traveler details for boarding pass association
    is_traveler: "boolean" = true, // True if this person gets a boarding pass
    
    // Phase 2+ fields (not yet populated)
    phone_number: "string" = null,
    email: "string" = null,
  },

  // Itinerary entry object (trip leg)
  ItineraryEntry: {
    id: "string",
    trip_id: "string",         // Link to Trip table
    destination_id: "string",  // Link to Destination table
    
    travel_date: "datetime",
    duration_hours: "number" = null,
    
    type: "enum['flight', 'train', 'hotel', 'transfer', 'activity']",
    
    // Flight info (optional) - for boarding pass association
    airline: "string" = null,
    flight_number: "string" = null,
  },

  // Destination object
  Destination: {
    id: "string",
    name: "string",
    country: "string",
    airport_city: "string",
    
    // Travel info (visible to all)
    entry_trip_date: "datetime",
    exit_trip_date: "datetime" = null, // Return date if round trip
  },

  // Boarding Pass object (Phase 2+)
  BoardingPass: {
    id: "string",
    traveler_id: "string",       // Link to Participant table
    flight_id: "string",         // Link to ItineraryEntry for association
    
    type: "enum['airline_generated', 'manual_precreated']",
    original_file_reference_id: "string", // Store original QR/image
    
    airline: "string" = null,
    flight_number: "string" = null,
    departure_date: "datetime",
    seat_number: "string" = null,
    
    checkin_status: "enum['pending', 'checked_in']", = "pending"
  },

  // FileReference - Maps user-uploaded files to IndexedDB IDs
  FileReference: {
    id: "string",                // Unique reference ID (UUID)
    trip_id: "string",           // Which trip does this belong to?
    category: "enum['flying_doc', 'boarding_pass']",
    
    title: "string" = null,      // Optional user-provided title
    
    file_reference_id: "string", // Link to actual FileStore storage (chromefiles)
    
    upload_type: "enum['manual', 'auto']" = "manual", // How was it uploaded?
  }
};
