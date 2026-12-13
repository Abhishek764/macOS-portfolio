# Blog posts

Each `.md` file here (other than this README) becomes a post at `/blogs/<file-name>`.
Start the file with frontmatter:

```md
---
title: How I built my EKS platform with Terraform
summary: One or two sentences shown on the cards.
date: 2026-12-01
tags: [AWS, Terraform, Kubernetes]
cover: /blogs/eks-platform.png
---

## First section

Markdown body…
```

`cover` is optional; without it the card gets a generated cover. `##` and `###` headings form the table of contents.
