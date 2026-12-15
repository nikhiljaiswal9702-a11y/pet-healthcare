const Veterinarian = require('../models/Veterinarian');
const { ApiError, asyncHandler, isId, str } = require('../utils/helpers');
const { getSlots } = require('../services/appointmentService');

exports.list = asyncHandler(async (req, res) => {
  const q = { isActive: true };
  if (str(req.query.department)) q.department = str(req.query.department);
  const vets = await Veterinarian.find(q).select('-user').sort('name');
  res.json({ data: vets });
});

exports.slots = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(400, 'Invalid veterinarian id');
  const vet = await Veterinarian.findOne({ _id: req.params.id, isActive: true });
  if (!vet) throw new ApiError(404, 'Veterinarian not found');
  const exclude = isId(req.query.exclude) ? req.query.exclude : undefined;
  res.json({ data: await getSlots(vet, str(req.query.date), exclude) });
});
