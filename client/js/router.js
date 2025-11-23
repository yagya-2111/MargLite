/**
 * Simple router for Vyapaar Mitra
 */

import { showLoading, hideLoading } from './utils.js';

class Router {
    constructor() {
        this.routes = {};
        this.currentRoute = 'dashboard';
        this.init();
    }

    init() {
        // Handle navigation tabs
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const route = e.target.dataset.route;
                if (route) {
                    this.navigate(route);
                }
            });
        });

        // Handle browser back/forward
        window.addEventListener('popstate', (e) => {
            if (e.state && e.state.route) {
                this.loadRoute(e.state.route, false);
            }
        });

        // Load initial route
        const hash = window.location.hash.slice(1) || 'dashboard';
        this.navigate(hash, false);
    }

    /**
     * Register a route
     */
    register(route, handler) {
        this.routes[route] = handler;
    }

    /**
     * Navigate to a route
     */
    navigate(route, pushState = true) {
        if (pushState) {
            window.history.pushState({ route }, '', `#${route}`);
        }
        this.currentRoute = route;
        this.loadRoute(route);
    }

    /**
     * Load route handler
     */
    async loadRoute(route) {
        const mainContent = document.getElementById('main-content');
        if (!mainContent) return;

        // Update active tab
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.route === route);
        });

        // Show loading
        showLoading();

        try {
            // Get route handler
            const handler = this.routes[route];
            if (handler) {
                const html = await handler();
                mainContent.innerHTML = html;
                
                // Initialize route-specific scripts
                this.initRouteScripts(route);
            } else {
                mainContent.innerHTML = `<div class="error-page"><h2>Route not found: ${route}</h2></div>`;
            }
        } catch (error) {
            console.error('Error loading route:', error);
            mainContent.innerHTML = `<div class="error-page"><h2>Error loading page</h2><p>${error.message}</p></div>`;
        } finally {
            hideLoading();
        }
    }

    /**
     * Initialize route-specific scripts
     */
    initRouteScripts(route) {
        // This will be called after route content is loaded
        // Route handlers can attach event listeners here
        const event = new CustomEvent('routeLoaded', { detail: { route } });
        window.dispatchEvent(event);
    }

    /**
     * Get current route
     */
    getCurrentRoute() {
        return this.currentRoute;
    }
}

// Export singleton instance
const router = new Router();
export default router;

