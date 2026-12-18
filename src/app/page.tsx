import { HomeView } from "@/modules/portfolio/home/HomeView";
import { getPortfolioHomeData } from "@/modules/portfolio/service.server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { projects, journey, techGroups } = await getPortfolioHomeData();

  return <HomeView projects={projects} journey={journey} techGroups={techGroups} />;
}
