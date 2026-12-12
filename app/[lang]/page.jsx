import { Home } from "../site";
export default async function Page({ params }) {
  return <Home lang={(await params).lang} />;
}
