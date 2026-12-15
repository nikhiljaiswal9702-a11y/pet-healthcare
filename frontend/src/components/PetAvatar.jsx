import { PET_EMOJI } from '../utils/format';

export default function PetAvatar({ pet, size = 'h-14 w-14', text = 'text-2xl', rounded = 'rounded-2xl' }) {
  if (pet?.photo?.url) return <img src={pet.photo.url} alt={pet.name} className={`${size} ${rounded} object-cover`} />;
  return (
    <div className={`${size} ${rounded} ${text} flex shrink-0 items-center justify-center bg-gradient-to-br from-brand-100 to-leaf-100`}>
      {PET_EMOJI[pet?.type] || '🐾'}
    </div>
  );
}
