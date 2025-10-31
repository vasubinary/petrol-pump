// Smart Search Utility for intelligent table filtering
export interface SearchableItem {
  [key: string]: any;
}

export interface SearchResult<T> {
  item: T;
  score: number;
  matchedFields: string[];
  highlights: { [key: string]: string };
}

export class SmartSearch {
  private static calculateScore(item: SearchableItem, query: string, searchFields: string[]): SearchResult<SearchableItem> {
    const queryLower = query.toLowerCase().trim();
    const matchedFields: string[] = [];
    const highlights: { [key: string]: string } = {};
    let totalScore = 0;

    // Exact match bonus
    const exactMatchBonus = 100;
    // Partial match bonus
    const partialMatchBonus = 50;
    // Field priority weights
    const fieldWeights: { [key: string]: number } = {
      'name': 10,
      'phone': 9,
      'vehicleNumber': 8,
      'email': 7,
      'description': 6,
      'points': 5,
      'stock': 4,
      'city': 3,
      'state': 3,
      'address': 2
    };

    searchFields.forEach(field => {
      const fieldValue = item[field];
      if (!fieldValue) return;

      const fieldStr = String(fieldValue).toLowerCase();
      const weight = fieldWeights[field] || 1;

      // Exact match
      if (fieldStr === queryLower) {
        totalScore += exactMatchBonus * weight;
        matchedFields.push(field);
        highlights[field] = this.highlightMatch(String(fieldValue), query);
      }
      // Starts with query
      else if (fieldStr.startsWith(queryLower)) {
        totalScore += (exactMatchBonus * 0.8) * weight;
        matchedFields.push(field);
        highlights[field] = this.highlightMatch(String(fieldValue), query);
      }
      // Contains query
      else if (fieldStr.includes(queryLower)) {
        totalScore += partialMatchBonus * weight;
        matchedFields.push(field);
        highlights[field] = this.highlightMatch(String(fieldValue), query);
      }
      // Fuzzy match (Levenshtein distance)
      else {
        const distance = this.levenshteinDistance(fieldStr, queryLower);
        const maxLength = Math.max(fieldStr.length, queryLower.length);
        const similarity = (maxLength - distance) / maxLength;
        
        if (similarity > 0.6) { // 60% similarity threshold
          totalScore += (partialMatchBonus * similarity) * weight;
          matchedFields.push(field);
          highlights[field] = this.highlightMatch(String(fieldValue), query);
        }
      }
    });

    return {
      item,
      score: totalScore,
      matchedFields,
      highlights
    };
  }

  private static levenshteinDistance(str1: string, str2: string): number {
    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));

    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;

    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          matrix[j - 1][i - 1] + indicator
        );
      }
    }

    return matrix[str2.length][str1.length];
  }

  private static highlightMatch(text: string, query: string): string {
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.replace(regex, '<mark class="bg-yellow-200 px-1 rounded">$1</mark>');
  }

  static search<T extends SearchableItem>(
    items: T[], 
    query: string, 
    searchFields: string[],
    limit: number = 50
  ): SearchResult<T>[] {
    if (!query.trim()) return items.map(item => ({ item, score: 0, matchedFields: [], highlights: {} }));

    const results = items
      .map(item => this.calculateScore(item, query, searchFields))
      .filter(result => result.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    return results;
  }

  // Specialized search for users
  static searchUsers(users: any[], query: string): SearchResult<any>[] {
    const searchFields = ['name', 'phone', 'vehicleNumber', 'email', 'city', 'state'];
    return this.search(users, query, searchFields);
  }

  // Specialized search for gifts
  static searchGifts(gifts: any[], query: string): SearchResult<any>[] {
    const searchFields = ['name', 'description', 'points', 'category'];
    return this.search(gifts, query, searchFields);
  }

  // Get search suggestions based on common patterns
  static getSearchSuggestions(items: SearchableItem[], searchFields: string[]): string[] {
    const suggestions = new Set<string>();
    
    items.forEach(item => {
      searchFields.forEach(field => {
        const value = item[field];
        if (value && typeof value === 'string') {
          // Add full value
          suggestions.add(value);
          // Add words from the value
          value.split(/\s+/).forEach(word => {
            if (word.length > 2) {
              suggestions.add(word);
            }
          });
        }
      });
    });

    return Array.from(suggestions).slice(0, 10);
  }
}
