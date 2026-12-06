/* Dispatch MVP — fake seed data (STATIC PROTOTYPE ONLY).
   All people, callers, phone numbers (555-xxxx), and addresses are
   invented for testing. No real personal data. */
window.DISPATCH_SEED = {
  org: { id: "org-1", name: "Chaverim of NEPA (Demo Org)" },
  callNatures: ["Flat Tire", "Dead Battery / Jump Start", "Lockout", "Out of Fuel", "Tow Needed", "Other"],
  users: [
    { id: "u-super", name: "Sam Admin", role: "super-admin", phone: "555-0001", inventoryManager: false, unit: "" },
    { id: "u-coord", name: "Rivka Coordinator", role: "coordinator", phone: "555-0002", inventoryManager: false, unit: "PA-01" },
    { id: "u-disp", name: "Dana Dispatcher", role: "dispatcher", phone: "555-0003", inventoryManager: false, unit: "PA-02" },
    { id: "u-m1", name: "Moishe Member", role: "member", phone: "555-0011", inventoryManager: false, unit: "PA-05" },
    { id: "u-m2", name: "Yossi Member", role: "member", phone: "555-0012", inventoryManager: false, unit: "PA-09" },
    { id: "u-m3", name: "Levi Member", role: "member", phone: "555-0013", inventoryManager: true, unit: "PA-19" },
    { id: "u-m4", name: "Shmuel Member", role: "member", phone: "555-0014", inventoryManager: false, unit: "PA-21" }
  ],
  savedAddresses: [
    "100 Main St, Kingston, PA",
    "45 Market St, Wilkes-Barre, PA",
    "12 River Rd, Pittston, PA",
    "200 Wyoming Ave, Kingston, PA"
  ],
  // Excluded from history-based suggestions (records are kept; normal
  // typeahead while typing is unaffected; does not cross organisations).
  excludedAddresses: ["300 Mall Dr, Wilkes-Barre, PA"],
  fleet: [
    { id: "v1", name: "Ford Transit", active: true },
    { id: "v2", name: "Honda Accord", active: true },
    { id: "v3", name: "Pickup Truck", active: false }
  ],
  equipment: [
    // Every item has its own item number (tag), as printed on its
    // label / QR code in the garage. Several of the same kind is normal.
    { id: "e1", tag: "EQ-101", name: "Jump starter pack", kind: "call-only", status: "in-stock", callId: null, checkedOutBy: null },
    { id: "e2", tag: "EQ-201", name: "Hydraulic jack", kind: "call-only", status: "out-on-call", callId: "c1", checkedOutBy: "u-m1" },
    { id: "e3", tag: "EQ-301", name: "Tire inflator", kind: "call-only", status: "in-stock", callId: null, checkedOutBy: null },
    { id: "e4", tag: "EQ-401", name: "Flashlight set", kind: "call-only", status: "in-stock", callId: null, checkedOutBy: null },
    { id: "e5", tag: "EQ-501", name: "Lockout kit", kind: "call-only", status: "in-stock", callId: null, checkedOutBy: null },
    { id: "e6", tag: "EQ-601", name: "Spare tire (loan)", kind: "loan-only", status: "out-on-loan", callId: "c4", checkedOutBy: "u-m2" },
    { id: "e7", tag: "EQ-102", name: "Jump starter pack", kind: "call-only", status: "in-stock", callId: null, checkedOutBy: null },
    { id: "e8", tag: "EQ-103", name: "Jump starter pack", kind: "call-only", status: "in-stock", callId: null, checkedOutBy: null },
    { id: "e9", tag: "EQ-202", name: "Hydraulic jack", kind: "call-only", status: "in-stock", callId: null, checkedOutBy: null },
    { id: "e10", tag: "EQ-302", name: "Tire inflator", kind: "call-only", status: "in-stock", callId: null, checkedOutBy: null },
    { id: "e11", tag: "EQ-502", name: "Lockout kit", kind: "call-only", status: "in-stock", callId: null, checkedOutBy: null },
    { id: "e12", tag: "EQ-701", name: "Gas can, 2 gal", kind: "call-only", status: "in-stock", callId: null, checkedOutBy: null },
    { id: "e13", tag: "EQ-702", name: "Gas can, 2 gal", kind: "call-only", status: "in-stock", callId: null, checkedOutBy: null },
    { id: "e14", tag: "EQ-602", name: "Spare tire (loan)", kind: "loan-only", status: "in-stock", callId: null, checkedOutBy: null }
  ],
  loans: [
    { id: "l1", itemId: "e6", callId: "c4", borrower: "Dana Demo", loanAgreed: true, status: "out", createdAt: "2026-11-10T10:00:00",
      collateralCollected: true, collateralNote: "$40 cash deposit (fake)", dueDate: "2026-11-17", returnedAt: null }
  ],
  calls: [
    {
      id: "c1", incident: "INC-1042", nature: "Flat Tire", status: "open",
      address: "100 Main St, Kingston, PA", crossStreets: "Near Main St & Union St", vehicle: "Honda Accord",
      vehicleColor: "Silver", plate: "ABC-1234",
      callerName: "Avi Demo", callerPhone: "555-0101",
      notes: "Front right tire flat, spare in trunk.",
      coordinates: "", mapsLink: "", urgent: false, notify: true,
      createdAt: "2026-11-17T14:20:00", closedAt: null, outcome: null,
      responders: [{ userId: "u-m1", eta: "15 min", at: "2026-11-17T14:25:00" }],
      backupNeeded: false, equipmentOut: ["e2"], lentPending: []
    },
    {
      id: "c2", incident: "INC-1043", nature: "Dead Battery / Jump Start", status: "open",
      address: "45 Market St, Wilkes-Barre, PA", crossStreets: "Between Market St & River St", vehicle: "Toyota Camry",
      vehicleColor: "Blue", plate: "XYZ-5678",
      callerName: "Ben Demo", callerPhone: "555-0102",
      notes: "Car will not start, lights dim.",
      coordinates: "", mapsLink: "", urgent: true, notify: true,
      createdAt: "2026-11-17T15:05:00", closedAt: null, outcome: null,
      responders: [], backupNeeded: false, equipmentOut: [], lentPending: []
    },
    {
      id: "c3", incident: "INC-1044", nature: "Lockout", status: "draft",
      address: "12 River Rd, Pittston, PA", vehicle: "Ford F-150",
      callerName: "Chaim Demo", callerPhone: "555-0103",
      notes: "Keys locked in truck.",
      coordinates: "", mapsLink: "", urgent: false, notify: false,
      createdAt: "2026-11-17T15:30:00", closedAt: null, outcome: null,
      responders: [], backupNeeded: false, equipmentOut: [], lentPending: []
    },
    {
      id: "c4", incident: "INC-1039", nature: "Out of Fuel", status: "closed",
      address: "200 Wyoming Ave, Kingston, PA", vehicle: "Nissan Altima",
      callerName: "Dana Demo", callerPhone: "555-0104",
      notes: "Ran out of gas on the highway.",
      coordinates: "", mapsLink: "", urgent: false, notify: true,
      createdAt: "2026-11-10T09:00:00", closedAt: "2026-11-10T09:50:00", outcome: "Corrected",
      responders: [{ userId: "u-m2", eta: "20 min", at: "2026-11-10T09:10:00" }],
      backupNeeded: false, equipmentOut: [], lentPending: []
    },
    {
      id: "c5", incident: "INC-1038", nature: "Flat Tire", status: "closed",
      address: "100 Main St, Kingston, PA", vehicle: "Chevy Malibu",
      callerName: "Avi Demo", callerPhone: "555-0101",
      notes: "Caller cancelled before anyone arrived.",
      coordinates: "", mapsLink: "", urgent: false, notify: true,
      createdAt: "2026-11-09T18:00:00", closedAt: "2026-11-09T18:20:00", outcome: "Cancelled",
      responders: [], backupNeeded: false, equipmentOut: [], lentPending: []
    }
  ],
  // Flagged callers (phone digits) and notes saved with an address.
  // Fake notes for testing only.
  flaggedCallers: [
    { phone: "5550104", category: "prank", note: "Fake flag for testing: confirm the exact spot by phone before sending anyone.", by: "u-coord", at: "2026-11-10T10:30:00" }
  ],
  flagLog: [
    { phone: "5550104", action: "flagged", category: "prank", note: "Fake flag for testing: confirm the exact spot by phone before sending anyone.", by: "u-coord", at: "2026-11-10T10:30:00" }
  ],
  // Who opened a call while its caller's number was showing (R7).
  callerViews: [],
  addressNotes: {
    "45 Market St, Wilkes-Barre, PA": "Fake note: the lot entrance is on River St, gate code 1234."
  },
  hiddenRequests: [
    { id: "r1", callId: "c4", requesterId: "u-m2", fields: ["name", "phone"], status: "approved", durationMinutes: 60, approvedBy: "u-disp", approvedAt: "2026-11-10T10:00:00", expiresAt: "2026-11-10T11:00:00" }
  ],
  alerts: [
    { id: "a1", callId: "c1", kind: "call", urgent: false, text: "New call INC-1042: Flat Tire at 100 Main St, Kingston, PA", at: "2026-11-17T14:20:00" },
    { id: "a2", callId: "c2", kind: "call", urgent: true, text: "URGENT call INC-1043: Dead Battery at 45 Market St, Wilkes-Barre, PA", at: "2026-11-17T15:05:00" }
  ],
  activityLog: [
    { at: "2026-11-17T14:20:00", text: "INC-1042 created by Dana Dispatcher" },
    { at: "2026-11-17T14:25:00", text: "Moishe Member responded to INC-1042 (ETA 15 min)" }
  ]
};
