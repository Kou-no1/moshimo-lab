import {galleryEntries} from './gallery.mjs';
// A read-only overview. An absent image never becomes a generated or approved illustration.
export function atlasCoverage(articles,media,priority){
  const illustrated=new Set(galleryEntries(articles,media).map(x=>x.article.id));
  const byId=new Map(articles.map(a=>[a.id,a]));
  return [...new Set(priority)].filter(id=>byId.get(id)?.question).map(id=>({
    articleId:id,
    kind:illustrated.has(id)?'illustrated':byId.get(id).model?'model-only':'pending',
    model:byId.get(id).model||null
  }));
}
