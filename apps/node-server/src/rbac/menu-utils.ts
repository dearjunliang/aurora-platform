import type { MenuItem, NavigationResponse } from '@aurora/shared';

export function buildMenuTree(items: MenuItem[]): MenuItem[] {
  const nodes = new Map<number, MenuItem>();
  for (const item of items) nodes.set(item.id, { ...item, children: [] });
  const roots: MenuItem[] = [];
  for (const node of nodes.values()) {
    const parent = node.parentId === null ? undefined : nodes.get(node.parentId);
    if (parent) parent.children?.push(node);
    else roots.push(node);
  }
  const sortNodes = (list: MenuItem[]): void => {
    list.sort((left, right) => left.sortOrder - right.sortOrder || left.id - right.id);
    for (const node of list) sortNodes(node.children ?? []);
  };
  sortNodes(roots);
  return roots;
}

export function flattenMenuTree(items: MenuItem[]): MenuItem[] {
  const result: MenuItem[] = [];
  const visit = (nodes: MenuItem[]): void => {
    for (const node of nodes) {
      result.push(node);
      visit(node.children ?? []);
    }
  };
  visit(items);
  return result;
}

export function createNavigation(
  allItems: MenuItem[],
  roleCode: string,
  assignedMenuIds: ReadonlySet<number>,
): NavigationResponse {
  const eligible = allItems.filter((item) => item.enabled && item.visible);
  const byId = new Map(allItems.map((item) => [item.id, item]));
  const allowedIds = new Set<number>();

  if (roleCode === 'ADMIN') {
    for (const item of eligible) allowedIds.add(item.id);
  } else {
    for (const id of assignedMenuIds) {
      let current = byId.get(id);
      while (current) {
        allowedIds.add(current.id);
        current = current.parentId === null ? undefined : byId.get(current.parentId);
      }
    }
  }

  const allowed = eligible.filter((item) => allowedIds.has(item.id));
  const permissions = [
    ...new Set(
      allowed
        .map((item) => item.permission)
        .filter((permission): permission is string => Boolean(permission)),
    ),
  ];
  return {
    menus: buildMenuTree(allowed.filter((item) => item.type !== 'BUTTON')),
    permissions,
  };
}
