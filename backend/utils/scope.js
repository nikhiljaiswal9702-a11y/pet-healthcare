const Veterinarian = require('../models/Veterinarian');

// Filter that limits a query to what the current user may see.
// Owners: their own data. Vets: data linked to their vet profile. Admins: everything.
exports.scopeFor = async (user) => {
  if (user.role === 'owner') return { owner: user._id };
  if (user.role === 'vet') {
    const vet = await Veterinarian.findOne({ user: user._id });
    return { veterinarian: vet ? vet._id : null };
  }
  return {};
};
exports.vetProfileOf = (user) => Veterinarian.findOne({ user: user._id });
