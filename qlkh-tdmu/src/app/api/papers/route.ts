import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

// Tìm kiếm bài báo khoa học từ nhiều nguồn:
// - CrossRef (miễn phí, không cần API key)
// - OpenAlex (miễn phí, không cần API key)
// - Semantic Scholar (miễn phí, không cần API key)
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q') || '';
    const source = searchParams.get('source') || 'all'; // crossref | openalex | semantic | sciencedirect | all

    if (!query.trim()) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    let results: any[] = [];

    if (source === 'all') {
      // Tìm kiếm đồng thời từ cả 3 nguồn
      const [crossrefResults, openAlexResults, semanticResults, scienceDirectResults] = await Promise.allSettled([
        searchCrossRef(query),
        searchOpenAlex(query),
        searchSemanticScholar(query),
        searchScienceDirect(query),
      ]);

      if (crossrefResults.status === 'fulfilled') results.push(...crossrefResults.value);
      if (openAlexResults.status === 'fulfilled') results.push(...openAlexResults.value);
      if (semanticResults.status === 'fulfilled') results.push(...semanticResults.value);
      if (scienceDirectResults.status === 'fulfilled') results.push(...scienceDirectResults.value);

      // Sắp xếp: ưu tiên có citation count, open access
      results.sort((a, b) => {
        if (a.isOpenAccess && !b.isOpenAccess) return -1;
        if (!a.isOpenAccess && b.isOpenAccess) return 1;
        return (b.citationCount || 0) - (a.citationCount || 0);
      });

      // Giới hạn 10 kết quả
      results = results.slice(0, 10);
    } else if (source === 'openalex') {
      results = await searchOpenAlex(query);
    } else if (source === 'semantic') {
      results = await searchSemanticScholar(query);
    } else if (source === 'sciencedirect') {
      results = await searchScienceDirect(query);
    } else {
      results = await searchCrossRef(query);
    }

    // Gợi ý từ khóa liên quan (từ kết quả Semantic Scholar)
    const relatedKeywords = extractRelatedKeywords(results, query);

    return NextResponse.json({ papers: results, relatedKeywords });
  } catch (error) {
    console.error('Error searching papers:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// CrossRef API
async function searchCrossRef(query: string) {
  try {
    const url = `https://api.crossref.org/works?query=${encodeURIComponent(query)}&rows=5&sort=relevance&select=title,author,published-print,published-online,container-title,DOI,URL,subject,publisher,is-referenced-by-count`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'QLKH-TDMU/1.0 (mailto:admin@tdmu.edu.vn)' },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) return [];
    const data = await res.json();
    const items = data.message?.items || [];

    return items.map((item: any) => ({
      title: Array.isArray(item.title) ? item.title[0] : item.title || 'Untitled',
      authors: (item.author || []).slice(0, 3).map((a: any) => `${a.given || ''} ${a.family || ''}`.trim()).join(', '),
      journal: Array.isArray(item['container-title']) ? item['container-title'][0] : item['container-title'] || '',
      year: item['published-print']?.['date-parts']?.[0]?.[0] || item['published-online']?.['date-parts']?.[0]?.[0] || null,
      doi: item.DOI || '',
      url: item.URL || (item.DOI ? `https://doi.org/${item.DOI}` : ''),
      abstract: '',
      citationCount: item['is-referenced-by-count'] || 0,
      isOpenAccess: false,
      subjects: (item.subject || []).slice(0, 3),
      source: 'CrossRef',
      publisher: item.publisher || '',
    }));
  } catch (e) {
    console.error('CrossRef error:', e);
    return [];
  }
}

// OpenAlex API
async function searchOpenAlex(query: string) {
  try {
    const url = `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per_page=5&sort=relevance_score:desc&select=title,authorships,primary_location,publication_year,doi,open_access,cited_by_count,abstract_inverted_index,topics`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'QLKH-TDMU/1.0 (mailto:admin@tdmu.edu.vn)' },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) return [];
    const data = await res.json();
    const items = data.results || [];

    return items.map((item: any) => ({
      title: item.title || 'Untitled',
      authors: (item.authorships || []).slice(0, 3).map((a: any) => a.author?.display_name || '').filter(Boolean).join(', '),
      journal: item.primary_location?.source?.display_name || '',
      year: item.publication_year || null,
      doi: item.doi ? item.doi.replace('https://doi.org/', '') : '',
      url: item.doi || item.primary_location?.landing_page_url || '',
      abstract: invertedIndexToText(item.abstract_inverted_index),
      citationCount: item.cited_by_count || 0,
      isOpenAccess: item.open_access?.is_oa || false,
      subjects: (item.topics || []).slice(0, 3).map((t: any) => t.display_name),
      source: 'OpenAlex',
      publisher: '',
    }));
  } catch (e) {
    console.error('OpenAlex error:', e);
    return [];
  }
}

// Semantic Scholar API
async function searchSemanticScholar(query: string) {
  try {
    const url = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(query)}&limit=5&fields=title,authors,year,abstract,citationCount,isOpenAccess,journal,externalIds,url`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) return [];
    const data = await res.json();
    const items = data.data || [];

    return items.map((item: any) => ({
      title: item.title || 'Untitled',
      authors: (item.authors || []).slice(0, 3).map((a: any) => a.name || '').join(', '),
      journal: item.journal?.name || '',
      year: item.year || null,
      doi: item.externalIds?.DOI || '',
      url: item.url || (item.externalIds?.DOI ? `https://doi.org/${item.externalIds.DOI}` : ''),
      abstract: item.abstract ? (item.abstract.length > 200 ? item.abstract.substring(0, 200) + '...' : item.abstract) : '',
      citationCount: item.citationCount || 0,
      isOpenAccess: item.isOpenAccess || false,
      subjects: [],
      source: 'Semantic Scholar',
      publisher: '',
    }));
  } catch (e) {
    console.error('Semantic Scholar error:', e);
    return [];
  }
}

// ScienceDirect (via CrossRef, filtered by Elsevier DOI prefix 10.1016)
async function searchScienceDirect(query: string) {
  try {
    const url = `https://api.crossref.org/works?query=${encodeURIComponent(query)}&rows=5&sort=relevance&filter=prefix:10.1016&select=title,author,published-print,published-online,container-title,DOI,URL,subject,publisher,is-referenced-by-count,abstract`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'QLKH-TDMU/1.0 (mailto:admin@tdmu.edu.vn)' },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) return [];
    const data = await res.json();
    const items = data.message?.items || [];

    return items.map((item: any) => ({
      title: Array.isArray(item.title) ? item.title[0] : item.title || 'Untitled',
      authors: (item.author || []).slice(0, 3).map((a: any) => `${a.given || ''} ${a.family || ''}`.trim()).join(', '),
      journal: Array.isArray(item['container-title']) ? item['container-title'][0] : item['container-title'] || '',
      year: item['published-print']?.['date-parts']?.[0]?.[0] || item['published-online']?.['date-parts']?.[0]?.[0] || null,
      doi: item.DOI || '',
      url: item.DOI ? `https://www.sciencedirect.com/search?query=${encodeURIComponent(Array.isArray(item.title) ? item.title[0] : item.title || '')}` : '',
      abstract: item.abstract ? item.abstract.replace(/<[^>]*>/g, '').substring(0, 200) + '...' : '',
      citationCount: item['is-referenced-by-count'] || 0,
      isOpenAccess: false,
      subjects: (item.subject || []).slice(0, 3),
      source: 'ScienceDirect',
      publisher: 'Elsevier',
    }));
  } catch (e) {
    console.error('ScienceDirect error:', e);
    return [];
  }
}

// Chuyển đổi abstract inverted index (OpenAlex) → text
function invertedIndexToText(invertedIndex: Record<string, number[]> | null): string {
  if (!invertedIndex) return '';
  try {
    const words: [string, number][] = [];
    for (const [word, positions] of Object.entries(invertedIndex)) {
      for (const pos of positions) {
        words.push([word, pos]);
      }
    }
    words.sort((a, b) => a[1] - b[1]);
    const text = words.map(w => w[0]).join(' ');
    return text.length > 200 ? text.substring(0, 200) + '...' : text;
  } catch {
    return '';
  }
}

// Trích xuất từ khóa liên quan từ kết quả
function extractRelatedKeywords(results: any[], originalQuery: string): string[] {
  const keywords = new Set<string>();
  const queryLower = originalQuery.toLowerCase();

  results.forEach(r => {
    (r.subjects || []).forEach((s: string) => {
      if (s && s.toLowerCase() !== queryLower && s.length < 40) {
        keywords.add(s);
      }
    });
  });

  return Array.from(keywords).slice(0, 5);
}
