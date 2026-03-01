export interface User {
  id: string;
  name: string;
  avatar: string; // URL or placeholder
  organization: string;
}

export interface Paper {
  id: string;
  title: string;
  authors: string[];
  journal: string;
  publishedAt: string;
  abstract: string;
  aiSummary: string;
  aiDiscussion: string;
  likeCount: number;
  commentCount: number;
}

export interface Comment {
  id: string;
  user: User;
  content: string;
  createdAt: string;
  likes: number;
}

export const mockUsers: User[] = [
  {
    id: "user-1",
    name: "Dr. Smith",
    avatar: "/avatars/user1.png",
    organization: "University of Tokyo",
  },
  {
    id: "user-2",
    name: "Jane Doe",
    avatar: "/avatars/user2.png",
    organization: "Kyoto University",
  },
];

export const mockPapers: Paper[] = [
  {
    id: "paper-1",
    title: "Climate Change Impact on Coastal Ecosystems",
    authors: ["Tanaka, K.", "Johnson, M."],
    journal: "Nature Climate Change",
    publishedAt: "2023-10-15",
    abstract: "This study investigates the long-term effects of rising sea levels...",
    aiSummary: "海面上昇が沿岸生態系に与える長期的な影響を調査。生物多様性の損失が予測より早いことを示唆。",
    aiDiscussion: "従来の予測モデルとの乖離が大きく、新たな適応策の必要性を提起している点が重要。",
    likeCount: 120,
    commentCount: 5,
  },
  {
    id: "paper-2",
    title: "Microplastics in Freshwater Systems",
    authors: ["Suzuki, A.", "Williams, R."],
    journal: "Environmental Science & Technology",
    publishedAt: "2023-11-02",
    abstract: "We analyzed the distribution of microplastics in major rivers...",
    aiSummary: "主要河川におけるマイクロプラスチックの分布を分析。都市部だけでなく上流地域でも汚染が進行。",
    aiDiscussion: "発生源の特定手法として新しいトレーサー技術を提案しており、実用性が高い。",
    likeCount: 85,
    commentCount: 2,
  },
];

export const mockComments: Comment[] = [
  {
    id: "comment-1",
    user: mockUsers[0],
    content: "This is a groundbreaking study. The methodology is very robust.",
    createdAt: "2023-10-16T10:00:00Z",
    likes: 15,
  },
  {
    id: "comment-2",
    user: mockUsers[1],
    content: "I agree, especially the part about biodiversity loss.",
    createdAt: "2023-10-16T11:30:00Z",
    likes: 8,
  },
];
