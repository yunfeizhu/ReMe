"""Use the unmodified ReMe steps with temporary Markdown files."""
from pathlib import Path
import asyncio, json, sys, tempfile
from datetime import date, timedelta
import frontmatter
root = Path(__file__).resolve().parent
sys.path.insert(0, str(root / "source"))
from reme.core.context import ApplicationContext
from reme.components.file_store import LocalFileStore
from reme.components.tag_index import LocalTagIndex
from reme.schema import FileNode, FileFrontMatter
from reme.steps.index.list_tag_files import ListTagFilesStep
from reme.steps.index.list_tags import ListTagsStep
from reme.steps.file_io.list import ListStep
from reme.steps.file_io.load import LoadStep

async def generate(path):
    app = ApplicationContext(workspace_dir=str(path))
    store = LocalFileStore(name="test", app_context=app, embedding_store="", tag_index="")
    store.tag_index = LocalTagIndex()
    nodes = []
    (path / 'daily').mkdir()
    for i in range(1, 102):
        filename = f'daily/{date(2026, 9, 1) + timedelta(days=i-1)}.md'
        target = path / filename
        target.write_text(f"---\nmemory_tags: [work]\n---\n\n# 工作笔记 {i:03d}\n",encoding="utf-8")
        nodes.append(FileNode(path=filename, st_mtime=target.stat().st_mtime, front_matter=FileFrontMatter(**frontmatter.load(target).metadata)))
    async def call(cls, **params):
        response = await cls(file_store=store, app_context=app)(**params)
        assert response.success, response.answer
        return response.model_dump(mode="json",include={"success", "answer", "metadata"})
    data = {}
    for count in [101,100]:
        if count == 100:
            last = path / nodes[-1].path
            last.write_text("---\nmemory_tags: []\n---\n\n# 工作笔记 101\n",encoding="utf-8")
            nodes[-1] = FileNode(path=nodes[-1].path,st_mtime=last.stat().st_mtime,front_matter=FileFrontMatter(**frontmatter.load(last).metadata))
        await store.tag_index.rebuild(nodes)
        data[str(count)] = {
            "tags": await call(ListTagsStep, page=1, page_size=60, order_by="file_count"),
            "pages": [await call(ListTagFilesStep,tags=["work"], path="", page=p, page_size=100) for p in [1,2]],
        }
        for r in data[str(count)]["pages"]:
            result = r["answer"]
            print(count, result["page"], result["total_pages"], result["range"], len(result["items"]), result["items"][-1:] )
            assert len(result["items"]) == (100 if result["page"]==1 else count-100)
    data["list"] = {p: await call(ListStep,path=p,recursive=True,limit=5000,include_hidden=False,sort_by="mtime",extensions=["md"]) for p in ["","daily"]}
    data["load"] = {n.path: await call(LoadStep,path=n.path) for n in nodes}
    (root / 'responses.json').write_text(json.dumps(data,ensure_ascii=False),encoding='utf-8')

with tempfile.TemporaryDirectory(dir=root) as td:
    asyncio.run(generate(Path(td)))
