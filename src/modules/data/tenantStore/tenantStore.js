export const ORGS = [
    {
        id: 'prod',
        orgId: '00D500000018fT5EAI',
        name: 'Acme Corp Production',
        type: 'Production',
        environment: 'Production',
        region: 'Hyperforce US-East',
        status: 'Active',
        provider: 'force.com',
        slackTierRank: 0,
    },
    {
        id: 'sandbox',
        orgId: '00D500000018fT5EBB',
        name: 'Acme Corp Sandbox',
        type: 'Sandbox',
        environment: 'Sandbox',
        region: 'Hyperforce US-East',
        status: 'Active',
        provider: 'force.com',
        slackTierRank: 0,
    },
    {
        id: 'slack-eg',
        orgId: 'T01EG23ABCD',
        name: 'Acme Corp — Enterprise Grid',
        type: 'Enterprise Grid',
        environment: 'Slack Enterprise Grid',
        region: 'US',
        status: 'Active',
        provider: 'slack',
        slackTierRank: 2,
    },
    {
        id: 'slack-bp',
        orgId: 'T02BP45EFGH',
        name: 'Acme Corp — Business+',
        type: 'Business+',
        environment: 'Slack Business+',
        region: 'US',
        status: 'Active',
        provider: 'slack',
        slackTierRank: 1,
    },
];

export function getOrgById(id) {
    return ORGS.find(o => o.id === id) || null;
}

export function getTenantSelectOptions() {
    return [
        { label: '— Select tenant —', value: '' },
        ...ORGS.map(o => ({ label: `${o.name} · ${o.environment}`, value: o.id })),
    ];
}

export function buildAssignmentFromOrg(org) {
    if (!org) return null;
    return {
        mode: 'existing',
        orgId: org.id,
        orgDisplayId: org.orgId,
        environment: org.environment,
        name: org.name,
        type: org.type,
    };
}
