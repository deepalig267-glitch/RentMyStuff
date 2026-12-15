export const CATEGORIES = [
  'Books & Study Materials',
  'Electronics',
  'Cameras & Photography',
  'Bicycles',
  'Sports Equipment',
  'Musical Instruments',
  'Furniture',
  'Home Appliances',
  'Other Items',
];

export const ITEM_CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];

export const ITEM_STATUSES = ['Available', 'Reserved', 'Rented', 'Unavailable'];

export const RENTAL_STATUSES = [
  'Pending',
  'Accepted',
  'Rejected',
  'Cancelled',
  'Rented',
  'Completed',
];

export const CATEGORY_DETAILS = [
  { name: 'Books & Study Materials', subtitle: 'Textbooks, exam guides & drafting kits' },
  { name: 'Electronics', subtitle: 'Laptops, calculators, projectors & tablets' },
  { name: 'Cameras & Photography', subtitle: 'DSLRs, mirrorless cameras, lenses & gimbals' },
  { name: 'Bicycles', subtitle: 'Mountain bikes, hybrids & city commuters' },
  { name: 'Sports Equipment', subtitle: 'Rackets, camping tents & outdoor gear' },
  { name: 'Musical Instruments', subtitle: 'Guitars, keyboards & audio gear' },
  { name: 'Furniture', subtitle: 'Ergonomic chairs, study tables & storage' },
  { name: 'Home Appliances', subtitle: 'Vacuum cleaners, washers & kitchen tools' },
  { name: 'Other Items', subtitle: 'Power tools, luggage & travel essentials' },
];

export const STATUS_BADGE_MAP = {
  Available: 'bg-success-subtle text-success border border-success-subtle',
  Reserved: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
  Rented: 'bg-info-subtle text-info-emphasis border border-info-subtle',
  Unavailable: 'bg-secondary-subtle text-secondary border border-secondary-subtle',
  Pending: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
  Accepted: 'bg-primary-subtle text-primary border border-primary-subtle',
  Rejected: 'bg-danger-subtle text-danger border border-danger-subtle',
  Cancelled: 'bg-secondary-subtle text-secondary border border-secondary-subtle',
  Completed: 'bg-success-subtle text-success border border-success-subtle',
};
