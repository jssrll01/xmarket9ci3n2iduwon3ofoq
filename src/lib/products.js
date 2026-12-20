import { totalStock, priceRange } from './variants';
import { supabase } from './supabase';

export async function fetchProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('kind', 'digital')
    .eq('archived', false)
    .order('created_at', { ascending: false });

  if (error) {
    console.warn('[products] fetch error:', error.message);
    return [];
  }

  return (data || []).map(p => ({
    id: p.legacy_id ?? p.id,
    uuid: p.id,
    name: p.name,
    category: p.category,
    sold: p.sold,
    store: p.store,
    verified: p.verified,
    preorder: p.preorder,
    instant: p.instant,
    images: p.images || [],
    description: p.description,
    variants: p.variants || [],
    variant_config: p.variant_config || {},
    variant_prices: p.variant_prices || {}, compare_at_price: p.compare_at_price || null,
    variant_stock: p.variant_stock || {},
    totalStock: totalStock({
      variant_config: p.variant_config,
      variant_stock: p.variant_stock,
    }),
    priceRange: priceRange({
      variant_config: p.variant_config,
      variant_prices: p.variant_prices,
    }),
    save_more: !!p.save_more,
    flash_sale: !!p.flash_sale,
  }));
}


export async function fetchProductById(id) {
  // id may be a legacy numeric id or a UUID; try both.
  let query = supabase.from('products').select('*').eq('archived', false);
  if (/^\d+$/.test(String(id))) {
    query = query.eq('legacy_id', Number(id));
  } else {
    query = query.eq('id', id);
  }
  const { data, error } = await query.maybeSingle();
  if (error || !data) return null;
  return mapProduct(data);
}

export async function fetchRelatedProducts(category, excludeId, limit = 8) {
  let query = supabase.from('products').select('*').eq('archived', false).limit(limit + 1);
  if (category) query = query.eq('category', category);
  const { data, error } = await query;
  if (error) return [];
  return (data || [])
    .map(mapProduct)
    .filter(p => String(p.id) !== String(excludeId))
    .slice(0, limit);
}

export const HOME_PAGE_SIZE = 50;

export async function fetchHomePage({ search, category, store, minRating, sort, seed, page = 1, pageSize = HOME_PAGE_SIZE }) {
  const { data, error } = await supabase.rpc('home_products', {
    p_search: search || '',
    p_category: category && category !== 'All' ? category : null,
    p_store: store || '',
    p_min_rating: minRating || 0,
    p_sort: sort || 'random',
    p_seed: seed || '',
    p_limit: pageSize,
    p_offset: (Math.max(1, page) - 1) * pageSize,
  });
  if (error) throw new Error(error.message);
  return {
    total: Number(data && data.total) || 0,
    items: ((data && data.rows) || []).map(mapProduct),
  };
}

export async function fetchHomeCategories() {
  const { data, error } = await supabase.rpc('home_categories');
  if (error) { console.warn('[categories]', error.message); return []; }
  return (data || []).map(r => r.category);
}

function mapProduct(p) {
  return {
    id: p.legacy_id ?? p.id,
    uuid: p.id,
    name: p.name,
    category: p.category,
    sold: p.sold,
    store: p.store,
    verified: p.verified,
    preorder: p.preorder,
    instant: p.instant,
    images: p.images || [],
    description: p.description,
    variants: p.variants || [],
    variant_config: p.variant_config || {},
    variant_prices: p.variant_prices || {}, compare_at_price: p.compare_at_price || null,
    variant_stock: p.variant_stock || {},
    totalStock: totalStock({
      variant_config: p.variant_config,
      variant_stock: p.variant_stock,
    }),
    priceRange: priceRange({
      variant_config: p.variant_config,
      variant_prices: p.variant_prices,
    }),
    save_more: !!p.save_more,
    flash_sale: !!p.flash_sale,
  };
}


export async function fetchProductStatsMap() {
  const { data, error } = await supabase
    .from('product_stats')
    .select('product_id, avg_rating, review_count, sold');
  if (error) { console.warn('[stats]', error.message); return {}; }
  const map = {};
  (data || []).forEach(r => {
    map[r.product_id] = {
      avgRating: Number(r.avg_rating) || 0,
      reviewCount: Number(r.review_count) || 0,
      sold: Number(r.sold) || 0,
    };
  });
  return map;
}
