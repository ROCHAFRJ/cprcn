"""Inject DB and PMBA logo into the HTML template."""
import os

with open("app_template.html","r",encoding="utf-8") as f:
    html = f.read()
with open("db_b64.txt","r") as f:
    db64 = f.read().strip()
with open("logo/pmba_b64.txt","r") as f:
    logo64 = f.read().strip()

# Use replace once each — placeholders are unique
out = html.replace("__DB_BASE64__", db64).replace("__LOGO_BASE64__", "data:image/jpeg;base64,"+logo64)

# Sanity checks
assert "__DB_BASE64__" not in out, "DB placeholder not replaced"
assert "__LOGO_BASE64__" not in out, "LOGO placeholder not replaced"
assert "Cargo.openModal" not in out, "Cargo references must be removed"
assert "page-cargo" not in out, "Cargo page must be removed"
assert "jspdf" in out and "xlsx" in out, "PDF/XLSX libs must be present"

with open("HExtra_PM_App.html","w",encoding="utf-8") as f:
    f.write(out)

print(f"Final: HExtra_PM_App.html  ({os.path.getsize('HExtra_PM_App.html')/1024/1024:.2f} MB)")
print("Sanity OK.")
