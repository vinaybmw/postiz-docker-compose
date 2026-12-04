# Postiz v2.26.1 upgrade preparation

Starting SHA: 43bb2a31bd271549666e6c71a78102b25993fb19

Reused existing Compose services, named volumes, pinned upstream image strategy, boot wrapper and LinkedIn personal patch. Changed only image pins and optional OAuth environment mappings. Verified provider variable names and callback paths against upstream v2.26.1 source. No live deployment or image build performed by this Git change. Build, schema compatibility, runtime health and OAuth/publishing tests remain required. No new credentials added to Git. Implementation SHA is the commit containing this report; branch main.
