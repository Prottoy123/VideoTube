import { Route, Routes } from "react-router-dom";
import { MainLayout } from "../components/layout/MainLayout";
import Home from "../pages/Home";
import { NotFound } from "../pages/NotFound";
import { PlaceholderPage } from "../pages/PlaceholderPage";
import { APP_ROUTES } from "../utils/constants";
import { ProtectedRoute } from "./ProtectedRoute";
import { PublicOnlyRoute } from "./PublicOnlyRoute";

function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route
          path={APP_ROUTES.LOGIN}
          element={
            <main className="flex min-h-screen items-center justify-center bg-zinc-950 p-4">
              <PlaceholderPage
                title="Sign In"
                description="Login form will connect to AuthContext and POST /users/login."
              />
            </main>
          }
        />
        <Route
          path={APP_ROUTES.REGISTER}
          element={
            <main className="flex min-h-screen items-center justify-center bg-zinc-950 p-4">
              <PlaceholderPage
                title="Create Account"
                description="Registration form will connect to POST /users/register with avatar upload."
              />
            </main>
          }
        />
      </Route>

      <Route element={<MainLayout />}>
        <Route path={APP_ROUTES.HOME} element={<Home />} />
        <Route
          path={APP_ROUTES.WATCH}
          element={
            <PlaceholderPage
              title="Watch Video"
              description="Video player, likes, subscriptions, and comments will be rendered here."
            />
          }
        />
        <Route
          path={APP_ROUTES.CHANNEL}
          element={
            <PlaceholderPage
              title="Channel Profile"
              description="Channel header, videos, playlists, and tweets will be rendered here."
            />
          }
        />

        <Route element={<ProtectedRoute />}>
          <Route
            path={APP_ROUTES.SUBSCRIPTIONS}
            element={<PlaceholderPage title="Subscriptions" />}
          />
          <Route
            path={APP_ROUTES.HISTORY}
            element={<PlaceholderPage title="Watch History" />}
          />
          <Route
            path={APP_ROUTES.LIKED_VIDEOS}
            element={<PlaceholderPage title="Liked Videos" />}
          />
          <Route
            path={APP_ROUTES.PLAYLISTS}
            element={<PlaceholderPage title="Playlists" />}
          />
          <Route
            path={APP_ROUTES.PLAYLIST_DETAIL}
            element={<PlaceholderPage title="Playlist Detail" />}
          />
          <Route
            path={APP_ROUTES.TWEETS}
            element={<PlaceholderPage title="Community Posts" />}
          />
          <Route
            path={APP_ROUTES.STUDIO}
            element={<PlaceholderPage title="Creator Studio" />}
          />
          <Route
            path={APP_ROUTES.SETTINGS}
            element={<PlaceholderPage title="Account Settings" />}
          />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
