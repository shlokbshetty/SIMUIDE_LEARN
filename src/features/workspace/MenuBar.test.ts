import { describe, expect, it } from 'vitest';
import { CLOUD_MENU_LABELS, filterMenuGroups, menuData } from './MenuBar';

const fileLabels = (cloudSaveEnabled: boolean) => {
  const fileGroup = filterMenuGroups(menuData, cloudSaveEnabled).find((g) => g.label === 'File');
  return (fileGroup?.items ?? []).flatMap((item) => ('label' in item ? [item.label] : []));
};

describe('filterMenuGroups', () => {
  it('hides cloud save actions when cloudSaveEnabled is false', () => {
    const labels = fileLabels(false);
    for (const cloudLabel of CLOUD_MENU_LABELS) {
      expect(labels).not.toContain(cloudLabel);
    }
    expect(labels).toContain('Save');
    expect(labels).toContain('Open...');
    // These work without a server.
    expect(labels).toEqual(expect.arrayContaining(['Import from Wokwi...', 'Export Wokwi diagram.json...', 'Copy Share Link']));
  });

  it('shows cloud save actions when cloudSaveEnabled is true', () => {
    const labels = fileLabels(true);
    for (const cloudLabel of CLOUD_MENU_LABELS) {
      expect(labels).toContain(cloudLabel);
    }
  });
});

describe('Edit menu', () => {
  it('lists duplicate, align and distribute', () => {
    const items = menuData.find((g) => g.label === 'Edit')!.items.flatMap((item) => ('label' in item ? [item.label] : []));
    expect(items).toEqual(expect.arrayContaining([
      'Duplicate', 'Align Left', 'Align Center', 'Align Right', 'Align Top', 'Align Middle', 'Align Bottom',
      'Distribute Horizontally', 'Distribute Vertically',
    ]));
  });
});
