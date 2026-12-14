"use client";

import { rustApi } from "@/lib/api/client";
import React, { useEffect, useState } from "react";
import AllCategory from "@/components/organism/AllCategory";
import { resolveExistingThumbnail } from "@/lib/hackernews/resolveImage";

interface PostItem {
  fileName?: string;
  title: string;
  date: string;
  classification: string;
  category: string;
  image: string;
}

interface Props {
  lan: string;
}

const HomeContent: React.FC<Props> = ({ lan }) => {
  const [recentPosts, setRecentPosts] = useState<PostItem[]>([]);
  const [hackernewsPosts, setHackernewsPosts] = useState<PostItem[]>([]);

  useEffect(() => {
    const mapPosts = (
      posts: {
        slug: string;
        title: string | null;
        created_at: string;
        classification: string;
        category: string;
        image: string | null;
      }[],
    ): Promise<PostItem[]> =>
      Promise.all(
        posts.map(async (p) => ({
          fileName: p.slug,
          title: p.title || "Untitled",
          date:
            p.classification === "trends" ? p.slug : p.created_at.split("T")[0],
          classification: p.classification,
          category: p.category,
          image: await resolveExistingThumbnail(p.image || ""),
        })),
      );

    const query = { lang: lan, per_page: 8 };
    Promise.all([
      rustApi.GET("/posts/recent", { params: { query } }),
      rustApi.GET("/posts/{classification}/{category}", {
        params: {
          path: { classification: "trends", category: "hackernews" },
          query,
        },
      }),
    ])
      .then(async ([recentRes, hnRes]) => {
        if (recentRes.data) {
          setRecentPosts(await mapPosts(recentRes.data.posts));
        }
        if (hnRes.data) {
          setHackernewsPosts(await mapPosts(hnRes.data.posts));
        }
      })
      .catch((err) => console.error("Failed to fetch posts:", err));
  }, [lan]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-full md:w-3/5">
        <div className="my-56"></div>
        <AllCategory posts={recentPosts} title="Recent Posts" lan={lan} />
        <div className="my-56"></div>
        <AllCategory
          posts={hackernewsPosts}
          title="Recent Hackernews"
          lan={lan}
        />
        <div className="my-56"></div>
      </div>
    </div>
  );
};

export default HomeContent;
