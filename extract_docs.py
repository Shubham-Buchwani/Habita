import fitz  # PyMuPDF
import docx
import os

docs_dir = r"d:\Society app\docs"
output_dir = r"d:\Society app\docs_text"
os.makedirs(output_dir, exist_ok=True)

for filename in os.listdir(docs_dir):
    filepath = os.path.join(docs_dir, filename)
    output_path = os.path.join(output_dir, os.path.splitext(filename)[0] + ".txt")
    
    if filename.endswith(".pdf"):
        doc = fitz.open(filepath)
        text = ""
        for page in doc:
            text += page.get_text()
        doc.close()
        with open(output_path, "w", encoding="utf-8") as f:
            f.write(text)
        print(f"Extracted: {filename} -> {os.path.basename(output_path)}")
    
    elif filename.endswith(".docx"):
        doc = docx.Document(filepath)
        text = "\n".join([para.text for para in doc.paragraphs])
        
        # Also extract tables
        for table in doc.tables:
            for row in table.rows:
                row_text = "\t".join([cell.text for cell in row.cells])
                text += "\n" + row_text
        
        with open(output_path, "w", encoding="utf-8") as f:
            f.write(text)
        print(f"Extracted: {filename} -> {os.path.basename(output_path)}")

print("\nDone!")
