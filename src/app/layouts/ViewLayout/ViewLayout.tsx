import { useEffect } from "react";
import { Outlet, matchPath, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

// routes
import { AppRoute } from "@/shared/routes";

// components
import { ErrorHandler } from "@/shared/components/organisms/ErrorHandler";
import { AppShellTemplate } from "@/shared/components/templates/AppShellTemplate";

// hooks
import { useScrollReset } from "@/shared/hooks";

// features
import { useAccount, useDataScope } from "@/features/auth";
import { TabBar, TabsProvider } from "@/features/tabs";
import {
  GuestMigrationDialog,
  useCache,
  useNewNoteShortcut,
  useNoteEvents,
} from "@/features/notes";

import { AppBottomNavigation } from "./AppBottomNavigation";
import { AppSidebar } from "./AppSidebar";
import { NavbarActions } from "./NavbarActions";
import { NavbarBrand } from "./NavbarBrand";
import { PAGE_HEADER_ROUTES } from "./constants";

/**
 * Signed-in layout: requires an account (or guest mode) and keeps notes fresh per route
 * and live (socket events)
 */
function ViewLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const { hasAccess } = useAccount();
  const scope = useDataScope();
  const { refresh } = useCache();

  // Inner pages bring their own top bar (back + breadcrumb)
  const hasPageHeader = PAGE_HEADER_ROUTES.some(
    (route) => matchPath(route, pathname) !== null,
  );

  useScrollReset();
  useNoteEvents();
  useNewNoteShortcut();

  // No account and not a guest (sign-out, failed refresh, other tab): back to sign-in
  useEffect(() => {
    if (!hasAccess) navigate(AppRoute.Auth);
  }, [hasAccess, navigate]);

  useEffect(() => {
    refresh();
  }, [pathname, refresh]);

  return (
    <TabsProvider key={scope} scope={scope}>
      <AppShellTemplate
        tabBar={<TabBar />}
        sidebar={<AppSidebar />}
        bottomNavigation={<AppBottomNavigation />}
        brand={<NavbarBrand />}
        actions={<NavbarActions />}
        hideHeader={hasPageHeader}
        navLabel={t("_accessibility:ariaLabels.headerActions")}
      >
        <ErrorHandler>
          <Outlet />
        </ErrorHandler>
      </AppShellTemplate>
      <GuestMigrationDialog />
    </TabsProvider>
  );
}

export default ViewLayout;
