import {
  NAV_GROUPS,
  ALL_NAV_ITEMS,
  findNavItemByPath,
} from '@/lib/design/navigation';

describe('Navigation Registry (Studio Ceramic & Sage)', () => {
  it('organizes routes into 4 distinct groups', () => {
    expect(NAV_GROUPS).toHaveLength(4);
    expect(NAV_GROUPS.map((g) => g.label)).toEqual([
      'Overview',
      'Academics',
      'Strategy & AI',
      'Tools & Records',
    ]);
  });

  it('has unique hrefs and unique iconKeys across all primary nav items', () => {
    const hrefs = ALL_NAV_ITEMS.map((item) => item.href);
    const iconKeys = ALL_NAV_ITEMS.map((item) => item.iconKey);

    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(new Set(iconKeys).size).toBe(iconKeys.length);
  });

  it('surfaces previously missing routes like /notes and /grade-scales', () => {
    const hrefs = ALL_NAV_ITEMS.map((item) => item.href);
    expect(hrefs).toContain('/notes');
    expect(hrefs).toContain('/grade-scales');
    expect(hrefs).toContain('/pyq');
    expect(hrefs).toContain('/profile');
  });

  it('resolves exact and nested dynamic routes via findNavItemByPath', () => {
    expect(findNavItemByPath('/dashboard')?.item.name).toBe('Dashboard');
    expect(findNavItemByPath('/subjects/sub_123')?.item.href).toBe('/subjects');
    expect(findNavItemByPath('/semesters/sem_456')?.item.href).toBe('/semesters');
    expect(findNavItemByPath('/notes/sub_123')?.item.href).toBe('/notes');
    expect(findNavItemByPath('/career/tum')?.item.href).toBe('/career');
    expect(findNavItemByPath('/strategy')?.item.href).toBe('/what-if');
    expect(findNavItemByPath('/unknown-route')).toBeNull();
  });
});
