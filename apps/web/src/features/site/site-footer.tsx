import { Wordmark } from "@/components/brand/logo";
import { TabLink } from "@/components/shared/nav-link";
import { getCopy } from "@/i18n/get-copy";
import { siteCopy } from "./copy";

export async function SiteFooter() {
  const c = await getCopy(siteCopy);
  const cols = [
    { title: c.product, links: [["/#get-app", c.getApp], ["/plans", c.navPlans], ["/live/results/live-38", c.navLive], ["/ssc/physics/dhaka-2024", c.boardsTitle], ["/org", c.forSchools]] },
    { title: c.resources, links: [["/blog", c.navBlog], ["/help", c.navHelp], ["/status", c.status], ["/credits", c.credits]] },
    { title: c.company, links: [["/ambassadors", c.ambassadors], ["/partners", c.partners], ["/parent", c.navParents]] },
  ];
  return (
    <footer className="mt-20 border-t bg-surface-2">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.3fr_repeat(3,1fr)]">
        <div>
          <Wordmark />
          <p className="mt-3 max-w-xs text-[14px] text-muted-foreground">{c.footerAbout}</p>
        </div>
        {cols.map((col) => (
          <div key={col.title}>
            <p className="mb-3 text-sm font-semibold">{col.title}</p>
            <ul className="space-y-2">
              {col.links.map(([href, label]) => (
                <li key={href}>
                  <TabLink href={href} className="text-[14px] text-muted-foreground hover:text-foreground">
                    {label}
                  </TabLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="border-t px-4 py-5 text-center text-[12.5px] text-muted-foreground pb-safe">{c.rights}</p>
    </footer>
  );
}
