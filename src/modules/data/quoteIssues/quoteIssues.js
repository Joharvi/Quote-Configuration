import { loadProducts, loadAssignments } from '../productStore/productStore';

export function getQuoteIssues() {
    const products = loadProducts();
    const assignments = loadAssignments();
    const unassigned = products.filter(p => !assignments[p.id]);
    return {
        issues: unassigned.map(p => ({
            id: p.id,
            severity: 'warning',
            message: `Configure Tenant | ${p.name}`,
            action: { label: 'Configure Tenant', event: 'configuretenant' },
        })),
        productCount: products.length,
        hasIssues: unassigned.length > 0,
        firstUnassigned: unassigned[0] || null,
    };
}
