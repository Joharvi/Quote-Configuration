import { loadProducts, loadAssignments } from '../productStore/productStore';

export function getQuoteIssues() {
    const products = loadProducts();
    const assignments = loadAssignments();
    const unassigned = products.filter(p => !assignments[p.id]);
    return {
        issues: unassigned.map(p => ({
            id: p.id,
            severity: 'warning',
            message: `"${p.name}" has child tenant setups incomplete`,
            action: { label: 'Configure Tenant', event: 'configuretenant' },
        })),
        productCount: products.length,
        hasIssues: unassigned.length > 0,
        firstUnassigned: unassigned[0] || null,
    };
}
