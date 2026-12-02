
from services.repository_loader import analyze_repository

result = analyze_repository("psf", "requests")

print("Repository:", result["repository"])
print("Total Files:", result["total_files"])
print("\nFirst 10 Files:")

for file in result["files"][:10]:
    print(file["path"])
