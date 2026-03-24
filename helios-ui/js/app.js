import { renderProspectView } from './views/prospectView.js?v=20';
import { renderOnboardingView } from './views/onboardingView.js?v=20';
import { renderMonitoringView } from './views/monitoringView.js?v=20';
import { renderLeadsView } from './views/leadsView.js?v=20';

const API_BASE = 'http://localhost:8081';

const state = {
    prospects: [],
    leads: [],
    currentView: 'prospect',
    preapprovalReport: null,
    onboardingReport: null
};

document.addEventListener('DOMContentLoaded', async () => {
    console.log("HELIOS Fullstack App Initialized");
    
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');
            
            const target = item.getAttribute('data-target');
            navigateTo(target);
        });
    });

    await loadData();
    navigateTo('prospect');
});

export async function loadData() {
    try {
        const prospRes = await fetch(`${API_BASE}/api/prospects`);
        state.prospects = await prospRes.json();
        
        const leadsRes = await fetch(`${API_BASE}/api/leads`);
        state.leads = await leadsRes.json();
    } catch (error) {
        console.error("Error loading API data:", error);
    }
}

export async function moveProspect(id, updates, targetView = null) {
    try {
        const res = await fetch(`${API_BASE}/api/prospects/${id}/move`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(updates)
        });
        if(res.ok) {
            await loadData(); // Reload full state
            if (targetView) {
                // Adjust sidebar active states visually
                document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
                const navItem = document.querySelector(`.nav-item[data-target="${targetView}"]`);
                if (navItem) navItem.classList.add('active');
                
                navigateTo(targetView);
            } else {
                navigateTo(state.currentView); // Refresh current view
            }
        }
    } catch(err) {
        console.error("Move error:", err);
    }
}

export async function evaluateOnboarding(prospectId) {
    try {
        const res = await fetch(`${API_BASE}/api/agents/evaluate`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ prospect_id: prospectId })
        });
        return await res.json();
    } catch(err) {
        console.error("Eval error", err);
        return null;
    }
}

function navigateTo(viewName) {
    state.currentView = viewName;
    const contentArea = document.getElementById('app-content');
    const pageTitle = document.getElementById('page-title');
    
    contentArea.innerHTML = '';
    setTimeout(() => { if(window.lucide) window.lucide.createIcons(); }, 10);

    switch(viewName) {
        case 'prospect':
            pageTitle.innerText = "Prospect Identification";
            renderProspectView(contentArea, state);
            break;
        case 'onboarding':
            pageTitle.innerText = "Onboarding Evaluation";
            renderOnboardingView(contentArea, state);
            break;
        case 'monitoring':
            pageTitle.innerText = "Ongoing Monitoring";
            renderMonitoringView(contentArea, state);
            break;
        case 'leads':
            pageTitle.innerText = "Leads Generation";
            renderLeadsView(contentArea, state);
            break;
    }
}

export function getState() { return state; }
export const getApiBase = () => API_BASE;
