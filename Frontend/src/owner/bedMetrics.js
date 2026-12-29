/**
 * Bed Metrics & Status Normalization Utility
 * 
 * Canonical source of truth for bed status normalization, mathematical derivation
 * of inventory statistics, assignment conflict detection, and genuinely vacant bed filtering.
 */

/**
 * Normalizes bed status to canonical lowercase values.
 * Null, undefined, empty, malformed, and unrecognized statuses return 'unknown'
 * and must NEVER be treated or counted as vacant.
 *
 * @param {string|any} status
 * @returns {'vacant'|'occupied'|'reserved'|'maintenance'|'unknown'}
 */
export const normalizeBedStatus = (status) => {
  if (!status || typeof status !== "string") return "unknown";
  const s = status.trim().toLowerCase();
  if (s === "vacant") return "vacant";
  if (s === "occupied") return "occupied";
  if (s === "reserved") return "reserved";
  if (s === "maintenance" || s === "blocked") return "maintenance";
  return "unknown";
};

/**
 * Determines whether a bed record has a populated resident assignment.
 * Supports ObjectId string, populated object, or non-empty string.
 *
 * @param {Object} bed
 * @returns {boolean}
 */
export const isResidentAssigned = (bed) => {
  if (!bed || typeof bed !== "object") return false;
  const res = bed.residentId || bed.resident;
  if (!res) return false;
  if (typeof res === "string" && res.trim() !== "") return true;
  if (typeof res === "object" && (res._id || Object.keys(res).length > 0)) return true;
  return false;
};

/**
 * Detects whether there is a conflict between bed status and resident assignment.
 * - Conflict: Status is 'vacant' but resident assignment is populated.
 * - Conflict: Status is 'occupied' but resident assignment is missing.
 *
 * @param {Object} bed
 * @returns {boolean}
 */
export const hasBedAssignmentConflict = (bed) => {
  if (!bed || typeof bed !== "object" || bed.isDeleted) return false;
  const norm = normalizeBedStatus(bed.status);
  const assigned = isResidentAssigned(bed);
  return (norm === "vacant" && assigned) || (norm === "occupied" && !assigned);
};

/**
 * Determines whether a bed record is genuinely vacant and eligible for allocation.
 * Requirements:
 * - Must be a valid object and NOT soft-deleted (`isDeleted: false`).
 * - Status must normalize strictly to 'vacant'.
 * - Must NOT have a populated resident assignment (fails closed if conflict detected).
 *
 * @param {Object} bed
 * @returns {boolean}
 */
export const isBedVacant = (bed) => {
  if (!bed || typeof bed !== "object") return false;
  if (bed.isDeleted) return false;
  if (normalizeBedStatus(bed.status) !== "vacant") return false;

  // Inconsistency: Status says Vacant, but residentId is populated.
  // Fail closed: must never offer an occupied/assigned bed as vacant.
  if (isResidentAssigned(bed)) {
    return false;
  }

  return true;
};

/**
 * Determines whether a bed record is occupied.
 *
 * @param {Object} bed
 * @returns {boolean}
 */
export const isBedOccupied = (bed) => {
  if (!bed || typeof bed !== "object") return false;
  if (bed.isDeleted) return false;
  return normalizeBedStatus(bed.status) === "occupied";
};

/**
 * Filters a bed array to return only genuinely vacant beds for admission/transfer/checkin.
 * Rejects deleted, occupied, reserved, maintenance, blocked, malformed, and assigned-vacant conflict beds.
 *
 * @param {Array} beds
 * @returns {Array}
 */
export const getGenuinelyVacantBeds = (beds = []) => {
  if (!Array.isArray(beds)) return [];
  return beds.filter(isBedVacant);
};

/**
 * Sanitizes any raw input (numeric strings, floats, negatives, Infinity, NaN, null, undefined)
 * into a safe, non-negative integer bed count.
 *
 * @param {any} val
 * @returns {number} Safe non-negative integer
 */
export const sanitizeBedCount = (val) => {
  if (val === null || val === undefined || typeof val === "boolean") return 0;
  const num = Number(val);
  if (!Number.isFinite(num) || Number.isNaN(num) || num <= 0) return 0;
  return Math.floor(num);
};

/**
 * Derives comprehensive bed inventory statistics.
 *
 * When verified bed records are available:
 * - totalBeds: count of all active (non-deleted) bed records
 * - occupiedBeds: count where normalized status is 'occupied'
 * - vacantBeds: count where normalized status is 'vacant' AND residentId is empty
 * - reservedBeds: count where normalized status is 'reserved'
 * - maintenanceBeds: count where normalized status is 'maintenance' (including blocked)
 * - unknownStatusBeds: count where status is unrecognized/malformed OR status/assignment conflicts
 * - Invariant: totalBeds === occupiedBeds + vacantBeds + reservedBeds + maintenanceBeds + unknownStatusBeds
 * - occupancyPercentage: Math.round((occupiedBeds / totalBeds) * 100), capped at 100 for UI layout safety
 * - rawOccupancyPercentage: uncapped percentage preserving true mathematical value
 * - isOverCapacity: true if occupiedBeds > totalBeds
 * - warnings: array of descriptive warning strings surfacing all anomalies
 *
 * When bed records are unavailable (legacy room capacity fallback):
 * - Clearly distinguishes estimated capacity from verified bed availability
 * - Does not fabricate confirmed vacant beds (vacantBeds = 0)
 * - Exposes estimatedVacantCapacity separately: Math.max(0, estimatedCapacity - estimatedOccupied)
 *
 * @param {Array} bedList - Array of bed records
 * @param {Array} roomList - Array of room records
 * @returns {Object} Verified bed metrics or distinguished estimated capacity
 */
export const deriveBedMetrics = (bedList = [], roomList = []) => {
  const validBeds = Array.isArray(bedList)
    ? bedList.filter((b) => b && typeof b === "object" && !b.isDeleted)
    : [];
  const validRooms = Array.isArray(roomList)
    ? roomList.filter((r) => r && typeof r === "object" && !r.isDeleted)
    : [];

  // Check if we have actual bed records directly or nested in rooms
  let effectiveBeds = validBeds;
  if (effectiveBeds.length === 0 && validRooms.length > 0) {
    const nestedBeds = validRooms.flatMap((r) =>
      Array.isArray(r.beds) ? r.beds.filter((b) => b && typeof b === "object" && !b.isDeleted) : []
    );
    if (nestedBeds.length > 0) {
      effectiveBeds = nestedBeds;
    }
  }

  const hasVerifiedBeds = effectiveBeds.length > 0;

  if (hasVerifiedBeds) {
    let occupied = 0;
    let vacant = 0;
    let reserved = 0;
    let maintenance = 0;
    let unknown = 0;
    let assignmentConflictCount = 0;
    const warnings = [];

    effectiveBeds.forEach((bed) => {
      const norm = normalizeBedStatus(bed.status);
      const hasResident = isResidentAssigned(bed);

      if (norm === "vacant") {
        if (hasResident) {
          // Status says Vacant, but resident is assigned. Fail closed:
          // Must not count as vacant. Count as unknown/conflicting.
          assignmentConflictCount++;
          unknown++;
          warnings.push(
            `Bed ${bed.bedNumber || bed._id || "unknown"} has status 'vacant' but has assigned residentId '${bed.residentId}'.`
          );
        } else {
          vacant++;
        }
      } else if (norm === "occupied") {
        occupied++;
        if (!hasResident) {
          assignmentConflictCount++;
          warnings.push(
            `Bed ${bed.bedNumber || bed._id || "unknown"} has status 'occupied' but residentId is missing.`
          );
        }
      } else if (norm === "reserved") {
        reserved++;
      } else if (norm === "maintenance") {
        maintenance++;
      } else {
        unknown++;
      }
    });

    const total = effectiveBeds.length;
    let rawOccupancyPercentage = 0;
    let occupancyPercentage = 0;
    let isOverCapacity = false;
    let overCapacityDelta = 0;

    if (total > 0) {
      rawOccupancyPercentage = Math.round((occupied / total) * 100);
      if (occupied > total) {
        isOverCapacity = true;
        overCapacityDelta = occupied - total;
        warnings.push(
          `Over-capacity detected: occupied beds (${occupied}) exceed total bed records (${total}).`
        );
        occupancyPercentage = 100; // Capped for UI progress bar safety
      } else {
        occupancyPercentage = rawOccupancyPercentage;
      }
    }

    return {
      hasVerifiedBeds: true,
      isEstimatedCapacity: false,
      totalBeds: total,
      occupiedBeds: occupied,
      vacantBeds: vacant,
      reservedBeds: reserved,
      maintenanceBeds: maintenance,
      unknownStatusBeds: unknown,
      assignmentConflictCount,
      occupancyPercentage,
      rawOccupancyPercentage,
      isOverCapacity,
      overCapacityDelta,
      hasInconsistentData: assignmentConflictCount > 0 || isOverCapacity,
      warnings,
      totalRooms: validRooms.length,
      estimatedVacantCapacity: 0,
    };
  }

  // Fallback when bed records have not been created yet
  // Strictly sanitize all capacities and occupied counts to safe non-negative integers
  const warnings = [];
  const estimatedCapacity = validRooms.reduce((acc, r) => {
    const rawCap = sanitizeBedCount(r.capacity);
    const rawBeds = sanitizeBedCount(r.totalBeds);
    const cap = rawCap > 0 ? rawCap : (rawBeds > 0 ? rawBeds : 0);
    return acc + cap;
  }, 0);

  const estimatedOccupied = validRooms.reduce((acc, r) => {
    return acc + sanitizeBedCount(r.occupiedBeds);
  }, 0);

  let rawOccupancyPercentage = 0;
  let occupancyPercentage = 0;
  let isOverCapacity = false;
  let overCapacityDelta = 0;

  if (estimatedCapacity > 0) {
    rawOccupancyPercentage = Math.round((estimatedOccupied / estimatedCapacity) * 100);
    if (estimatedOccupied > estimatedCapacity) {
      isOverCapacity = true;
      overCapacityDelta = estimatedOccupied - estimatedCapacity;
      warnings.push(
        `Over-capacity detected: estimated occupied (${estimatedOccupied}) exceeds estimated capacity (${estimatedCapacity}).`
      );
      occupancyPercentage = 100; // Capped for UI layout safety
    } else {
      occupancyPercentage = rawOccupancyPercentage;
    }
  }

  return {
    hasVerifiedBeds: false,
    isEstimatedCapacity: true,
    totalBeds: estimatedCapacity,
    occupiedBeds: estimatedOccupied,
    vacantBeds: 0, // Zero verified vacant beds: do NOT fabricate confirmed vacancy
    estimatedVacantCapacity: Math.max(0, estimatedCapacity - estimatedOccupied),
    reservedBeds: 0,
    maintenanceBeds: 0,
    unknownStatusBeds: 0,
    assignmentConflictCount: 0,
    occupancyPercentage,
    rawOccupancyPercentage,
    isOverCapacity,
    overCapacityDelta,
    hasInconsistentData: isOverCapacity,
    warnings,
    totalRooms: validRooms.length,
  };
};

export default {
  normalizeBedStatus,
  isResidentAssigned,
  hasBedAssignmentConflict,
  isBedVacant,
  isBedOccupied,
  getGenuinelyVacantBeds,
  sanitizeBedCount,
  deriveBedMetrics,
};
