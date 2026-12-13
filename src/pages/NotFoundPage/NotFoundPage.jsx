// NotFoundPage.jsx: the 404 page.
//
// Exports:
//   NotFoundPage (default)

import Button from "../../components/Button/Button";
import Card from "../../components/Card/Card";
import EmptyState from "../../components/EmptyState/EmptyState";
import TopBar from "../../components/TopBar/TopBar";

// Shown for any URL that isn't a page.
export default function NotFoundPage() {
  return (
    <>
      <TopBar />
      <main className="page">
        <Card>
          <EmptyState icon="404" title="Page not found">
            That page doesn't exist (or hasn't been built yet).
          </EmptyState>
          <div style={{ textAlign: "center", paddingBottom: 28 }}>
            <Button to="/" variant="primary">Go home</Button>
          </div>
        </Card>
      </main>
    </>
  );
}
