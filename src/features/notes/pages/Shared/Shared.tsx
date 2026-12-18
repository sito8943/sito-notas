import { Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

// icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUserGroup } from "@fortawesome/free-solid-svg-icons";

// routes
import { AppRoute } from "@/shared/routes";

// features
import { useAccount } from "@/features/auth";

// hooks
import { useGoBack } from "@/shared/hooks";
import { useSharedNotes } from "@/features/notes/hooks/useSharedNotes";
import { useMarkSharedSeen } from "@/features/notes/hooks/useMarkSharedSeen";

// components
import { PageHeader } from "@/shared/components/molecules/PageHeader";
import { LoadFailed } from "@/shared/components/molecules/LoadFailed";
import { SharedNote } from "@/features/notes/components/SharedNote";

import "./styles.css";

/** Notes other users shared with the user (read only) */
function Shared() {
  const { t } = useTranslation();
  const goBack = useGoBack(AppRoute.Home);
  const { isGuest } = useAccount();
  const { notes, isLoading, isError, error, retry } = useSharedNotes();
  // Opening the page clears the "new" badge
  useMarkSharedSeen();

  // Sharing needs an account
  if (isGuest) return <Navigate to={AppRoute.Home} replace />;

  return (
    <main className="shared">
      <PageHeader
        crumbs={[
          { label: t("_pages:note.notes"), to: AppRoute.Home },
          { label: t("_pages:routes.shared") },
        ]}
        onBack={goBack}
        backLabel={t("_accessibility:buttons.back")}
        navLabel={t("_pages:note.breadcrumb")}
      />
      <div className="shared-content">
        <header className="shared-heading">
          <h1 className="shared-title">{t("_pages:routes.shared")}</h1>
          <p className="shared-description">{t("_pages:shared.description")}</p>
        </header>

        {isLoading ? (
          <section className="shared-list">
            {[1, 2, 3].map((skeleton) => (
              <div key={skeleton} className="shared-skeleton skeleton-box" />
            ))}
          </section>
        ) : !notes ? (
          isError ? (
            <LoadFailed
              error={error}
              message={t("_accessibility:loadError.sharedFailed")}
              onRetry={retry}
            />
          ) : null
        ) : notes.length === 0 ? (
          <div className="shared-empty">
            <FontAwesomeIcon icon={faUserGroup} className="shared-empty-icon" />
            <p>{t("_pages:shared.emptyState")}</p>
          </div>
        ) : (
          <>
            {isError ? (
              <LoadFailed
                compact
                error={error}
                message={t("_accessibility:loadError.refreshFailed")}
                onRetry={retry}
              />
            ) : null}
            <section className="shared-list">
              {notes.map((note) => (
                <SharedNote key={note.id} note={note} />
              ))}
            </section>
          </>
        )}
      </div>
    </main>
  );
}

export default Shared;
