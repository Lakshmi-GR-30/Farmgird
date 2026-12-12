const prisma = require('../utils/prisma');
const { handleDisruption } = require('../algorithms/reallocationEngine');
const { getIO } = require('../socket/socketHandler');

/**
 * Add a new agricultural resource
 */
async function createResource(req, res, next) {
  try {
    const {
      name,
      type,
      description,
      latitude,
      longitude,
      operatingStart = '06:00',
      operatingEnd = '20:00',
      operatorRequired = false,
      fuelRequirement = 'DIESEL'
    } = req.body;

    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (!name || !type || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      return res.status(400).json({
        success: false,
        message: 'Name, type, and valid latitude/longitude coordinates are required.'
      });
    }

    const resource = await prisma.resource.create({
      data: {
        ownerId: req.user.id,
        name: name.trim(),
        type: type.toUpperCase(),
        description,
        latitude: lat,
        longitude: lng,
        status: 'AVAILABLE',
        maintenanceStatus: 'NORMAL',
        operatingStart,
        operatingEnd,
        operatorRequired: Boolean(operatorRequired),
        fuelRequirement
      }
    });

    const io = getIO();
    if (io) {
      io.emit('resourceStatusChanged', { resourceId: resource.id, status: 'AVAILABLE' });
    }

    res.status(201).json({ success: true, data: resource });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all resources owned by the logged-in owner
 */
async function getMyResources(req, res, next) {
  try {
    const resources = await prisma.resource.findMany({
      where: { ownerId: req.user.id },
      include: {
        bookings: {
          where: { status: 'ACTIVE' },
          include: {
            request: { include: { farm: true, farmer: true } }
          },
          orderBy: { startTime: 'asc' }
        },
        disruptions: {
          orderBy: { createdAt: 'desc' },
          take: 3
        }
      }
    });

    res.json({ success: true, data: resources });
  } catch (error) {
    next(error);
  }
}

/**
 * Update an existing resource
 */
async function updateResource(req, res, next) {
  try {
    const resourceId = parseInt(req.params.id);
    if (isNaN(resourceId)) {
      return res.status(400).json({ success: false, message: 'Invalid resource ID.' });
    }

    const {
      name,
      type,
      description,
      latitude,
      longitude,
      status,
      maintenanceStatus,
      operatingStart,
      operatingEnd,
      operatorRequired,
      fuelRequirement
    } = req.body;

    const resource = await prisma.resource.findUnique({
      where: { id: resourceId }
    });

    if (!resource || (req.user.role !== 'ADMIN' && resource.ownerId !== req.user.id)) {
      return res.status(404).json({ success: false, message: 'Resource not found or unauthorized.' });
    }

    const lat = latitude !== undefined ? parseFloat(latitude) : undefined;
    const lng = longitude !== undefined ? parseFloat(longitude) : undefined;
    if ((lat !== undefined && !Number.isFinite(lat)) || (lng !== undefined && !Number.isFinite(lng))) {
      return res.status(400).json({ success: false, message: 'Invalid latitude or longitude.' });
    }

    const updated = await prisma.resource.update({
      where: { id: resourceId },
      data: {
        name: name !== undefined ? name : undefined,
        type: type !== undefined ? type.toUpperCase() : undefined,
        description: description !== undefined ? description : undefined,
        latitude: lat,
        longitude: lng,
        status: status !== undefined ? status.toUpperCase() : undefined,
        maintenanceStatus: maintenanceStatus !== undefined ? maintenanceStatus.toUpperCase() : undefined,
        operatingStart: operatingStart !== undefined ? operatingStart : undefined,
        operatingEnd: operatingEnd !== undefined ? operatingEnd : undefined,
        operatorRequired: operatorRequired !== undefined ? Boolean(operatorRequired) : undefined,
        fuelRequirement: fuelRequirement !== undefined ? fuelRequirement : undefined
      }
    });

    const io = getIO();
    if (io) {
      io.emit('resourceStatusChanged', { resourceId: updated.id, status: updated.status });
    }

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a resource
 */
async function deleteResource(req, res, next) {
  try {
    const resourceId = parseInt(req.params.id);
    if (isNaN(resourceId)) {
      return res.status(400).json({ success: false, message: 'Invalid resource ID.' });
    }

    const resource = await prisma.resource.findUnique({
      where: { id: resourceId }
    });

    if (!resource || (req.user.role !== 'ADMIN' && resource.ownerId !== req.user.id)) {
      return res.status(404).json({ success: false, message: 'Resource not found or unauthorized.' });
    }

    await prisma.resource.delete({ where: { id: resourceId } });

    res.json({ success: true, message: 'Resource deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

/**
 * Get bookings for a specific resource
 */
async function getResourceBookings(req, res, next) {
  try {
    const resourceId = parseInt(req.params.id);
    if (isNaN(resourceId)) {
      return res.status(400).json({ success: false, message: 'Invalid resource ID.' });
    }

    const resource = await prisma.resource.findUnique({ where: { id: resourceId } });
    if (!resource || (req.user.role !== 'ADMIN' && resource.ownerId !== req.user.id)) {
      return res.status(404).json({ success: false, message: 'Resource not found or unauthorized.' });
    }

    const bookings = await prisma.booking.findMany({
      where: { resourceId },
      include: {
        request: {
          include: {
            farm: true,
            farmer: { select: { id: true, name: true, phone: true } }
          }
        }
      },
      orderBy: { startTime: 'asc' }
    });

    res.json({ success: true, data: bookings });
  } catch (error) {
    next(error);
  }
}

/**
 * Set maintenance status
 */
async function setMaintenanceStatus(req, res, next) {
  try {
    const resourceId = parseInt(req.params.id);
    if (isNaN(resourceId)) {
      return res.status(400).json({ success: false, message: 'Invalid resource ID.' });
    }

    const existing = await prisma.resource.findUnique({ where: { id: resourceId } });
    if (!existing || (req.user.role !== 'ADMIN' && existing.ownerId !== req.user.id)) {
      return res.status(404).json({ success: false, message: 'Resource not found or unauthorized.' });
    }

    const { maintenanceStatus, status } = req.body;

    const targetMaintenance = (maintenanceStatus || 'IN_PROGRESS').toUpperCase();
    const targetStatus = status ? status.toUpperCase() : (targetMaintenance === 'NORMAL' ? 'AVAILABLE' : 'MAINTENANCE');

    const resource = await prisma.resource.update({
      where: { id: resourceId },
      data: {
        maintenanceStatus: targetMaintenance,
        status: targetStatus
      }
    });

    const io = getIO();
    if (io) {
      io.emit('resourceStatusChanged', { resourceId: resource.id, status: resource.status });
    }

    res.json({ success: true, data: resource });
  } catch (error) {
    next(error);
  }
}

/**
 * Report resource breakdown -> Automatically triggers Dynamic Reallocation Engine!
 */
async function reportBreakdown(req, res, next) {
  try {
    const resourceId = parseInt(req.params.id);
    if (isNaN(resourceId)) {
      return res.status(400).json({ success: false, message: 'Invalid resource ID.' });
    }

    const existing = await prisma.resource.findUnique({ where: { id: resourceId } });
    if (!existing || (req.user.role !== 'ADMIN' && existing.ownerId !== req.user.id)) {
      return res.status(404).json({ success: false, message: 'Resource not found or unauthorized.' });
    }

    const { title = 'Equipment Mechanical Breakdown', description, reason, severity } = req.body;
    const breakdownDesc = description || reason || 'Reported field failure during operation';
    const validSeverities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
    const targetSeverity = severity && validSeverities.includes(String(severity).toUpperCase())
      ? String(severity).toUpperCase()
      : 'CRITICAL';

    // Create disruption record
    const disruption = await prisma.disruption.create({
      data: {
        resourceId,
        type: 'BREAKDOWN',
        title,
        description: breakdownDesc,
        startTime: new Date(),
        severity: targetSeverity,
        status: 'ACTIVE'
      }
    });


    // Run dynamic reallocation engine
    const io = getIO();
    const reallocationResult = await handleDisruption(disruption.id, prisma, io);

    res.status(201).json({
      success: true,
      message: 'Breakdown reported and dynamic reallocation completed.',
      data: reallocationResult
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createResource,
  getMyResources,
  updateResource,
  deleteResource,
  getResourceBookings,
  setMaintenanceStatus,
  reportBreakdown
};
