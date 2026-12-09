"""Small synthetic fixtures: media file validation, not content approval."""
import importlib.util, json, tempfile, unittest
from pathlib import Path
from PIL import Image
spec=importlib.util.spec_from_file_location('media_audit',Path(__file__).with_name('audit-media.py'))
auditmod=importlib.util.module_from_spec(spec);spec.loader.exec_module(auditmod)

class TestAudit(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.root=Path(self.tmp.name)
        for sub in ['original','web']:(self.root/'assets'/sub).mkdir(parents=True)
        self.m={};self.add('s55-01')
    def tearDown(self):self.tmp.cleanup()
    def add(self,id):
        a=id+'-main';o=f'assets/original/{a}.png';w=f'assets/web/{a}.webp'
        Image.new('RGB',(200,100),'red').save(self.root/o)
        Image.new('RGB',(100,50),'red').save(self.root/w)
        self.m[id]={'assetId':a,'articleId':id,'path':w,'originalPath':o,'originalPixels':[200,100],'webPixels':[100,50],'generationId':'test','alt':'test','caption':'test','reviewStatus':'review','rightsStatus':'pending'}
    def check(self):
        (self.root/'media.mjs').write_text('export const mediaByArticle = '+json.dumps(self.m)+';')
        return auditmod.audit(self.root)
    def test_valid(self):self.assertEqual(self.check()['passed'],1)
    def test_missing(self):
        (self.root/self.m['s55-01']['path']).unlink();self.assertIn('missing',self.check()['errors'][0])
    def test_bad_id(self):
        self.m['s55-01']['articleId']='s55-02';self.assertIn('ID mismatch',self.check()['errors'][0])
    def test_wrong_size(self):
        self.m['s55-01']['webPixels']=[101,50];self.assertIn('dimensions',self.check()['errors'][0])
    def test_wrong_format(self):
        Image.new('RGB',(100,50),'red').save(self.root/self.m['s55-01']['path'],format='PNG');self.assertIn('format',self.check()['errors'][0])
    def test_duplicate(self):
        self.add('s55-02');self.assertIn('duplicate',self.check()['errors'][0])
    def test_upscaled(self):
        p=self.root/self.m['s55-01']['path'];Image.new('RGB',(300,150),'red').save(p);self.m['s55-01']['webPixels']=[300,150];self.assertIn('upscaled',self.check()['errors'][0])
    def test_path_mismatch(self):
        self.m['s55-01']['path']='assets/web/not-the-article.webp';self.assertIn('path mismatch',self.check()['errors'][0])

if __name__=='__main__':unittest.main(verbosity=2)
