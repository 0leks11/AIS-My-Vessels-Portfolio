from pathlib import Path
from weasyprint import HTML
from pypdf import PdfReader

root=Path(__file__).resolve().parents[1]
path=root/'frontend/public/ResumePDF/OleksiiKozyrevCV.pdf'
HTML(filename=str(root/'resume-source/cv_mechatronics.html')).write_pdf(path)
reader=PdfReader(path)
assert len(reader.pages)==2, f'Expected two pages, got {len(reader.pages)}'
text='\n'.join(page.extract_text() for page in reader.pages)
for required in ('MILADY','Engine Cadet','Jun–Dec 2014','Feb–Jun 2024','Kerch','2013'):
 assert required in text, required
for obsolete in ('Pending record','Exact dates pending','contract/flight','9.5 years','Master of Engineering'):
 assert obsolete not in text, obsolete
print('Verified two-page CV with confirmed MILADY and GSL VIOLETTA service periods.')
