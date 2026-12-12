import { load, type CheerioAPI } from "cheerio";

function structuredJob($: CheerioAPI) {
  for (const script of $('script[type="application/ld+json"]').toArray()) {
    try {
      const raw = JSON.parse($(script).text());
      const entries = [raw].flat().flatMap((v) => v?.["@graph"] ?? [v]);
      const job = entries.find(
        (v) =>
          v?.["@type"] === "JobPosting" &&
          typeof v.description === "string" &&
          v.description.trim(),
      );
      if (job) {
        const location = [job.jobLocation].flat()[0];
        const address = location?.address;
        return {
          title: job.title,
          company: job.hiringOrganization?.name,
          location:
            location?.name ||
            [
              address?.addressLocality,
              address?.addressRegion,
              address?.addressCountry?.name ?? address?.addressCountry,
            ]
              .filter(Boolean)
              .join(", "),
          description: job.description as string,
        };
      }
    } catch {
      continue;
    }
  }
}

function plainText(html: string) {
  const $ = load(html);
  $("script,style,button,noscript").remove();
  $("br,p,li,div,h2,h3,h4").after("\n");
  return $("body")
    .text()
    .split(/\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

export function extractPosting(html: string, linkedIn: boolean) {
  const $ = load(html);
  const job = structuredJob($);
  const field = (selector: string) =>
    $(selector).first().text().replace(/\s+/g, " ").trim();
  if (job || linkedIn) {
    const description = plainText(
      job?.description ??
        $(
          ".show-more-less-html__markup, .description__text, .jobs-description__content",
        )
          .first()
          .html() ??
        "",
    );
    if (!description || (linkedIn && description.length < 40)) return "";
    const title =
      job?.title || field(".top-card-layout__title, .topcard__title, h1");
    const company =
      job?.company ||
      field(
        ".topcard__org-name-link, .topcard__flavor:first-child, .top-card-layout__card .topcard__flavor",
      );
    const location =
      job?.location || field(".topcard__flavor--bullet, .topcard__location");
    if (linkedIn && !title) return "";
    return [title, company, location, description]
      .filter((v) => typeof v === "string" && v.trim())
      .join("\n")
      .slice(0, 30000);
  }
  $("script,style,nav,footer,header").remove();
  const main = $("main,article").first();
  return plainText((main.length ? main : $("body")).html() ?? "").slice(
    0,
    30000,
  );
}
