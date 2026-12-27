import axios from "axios";
import { useQuery, useQueryClient } from "@tanstack/react-query";

const API = `${process.env.REACT_APP_BACKEND_URL || ""}/api`;
const CMS = process.env.REACT_APP_NEWS_API_BASE || "https://clr.koodh.com/api/news";
const CMS_SITE = process.env.REACT_APP_NEWS_SITE_PATH || "/ynnck/homepagina";

let direct = false;

export const imgUrl = (src, w = 1200) => (src && !direct ? `${API}/img?src=${encodeURIComponent(src)}&w=${w}` : src);

// Use the site backend; if it is unreachable, read the CMS directly.
const load = async (apiPath, cmsPath) => {
  try {
    return (await axios.get(`${API}${apiPath}`, { timeout: 20000 })).data;
  } catch (e) {
    if (e.response?.status === 404 || !CMS) throw e;
    const data = (await axios.get(`${CMS}${cmsPath}`, { timeout: 20000 })).data;
    direct = true;
    return data;
  }
};

export const useExperiences = () =>
  useQuery({ queryKey: ["experiences"], queryFn: () => load("/experiences", CMS_SITE).then((d) => d.items || []), retry: 1 });

export const useExperience = (id) => {
  const qc = useQueryClient();
  return useQuery({
    queryKey: ["experience", id],
    queryFn: () => load(`/experiences/${id}`, `/articles/${encodeURIComponent(id)}`),
    // Title and photo are already known when coming from the list, so the page opens at once.
    placeholderData: () => qc.getQueryData(["experiences"])?.find((x) => x.id === id),
    retry: (n, e) => e.response?.status !== 404 && n < 1,
  });
};

export const toCard = (a) => ({ id: a.id, title: a.title, img: imgUrl(a.image_url, 1200), to: `/work/${a.id}` });
