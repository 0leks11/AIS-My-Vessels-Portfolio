# Portfolio frontend deploys

Open a pull request for frontend changes. Once it is merged into `main`, Cloudflare Workers Builds runs the frontend tests and builds the site from this directory. Successful builds publish to the existing `oleksii-kozyrev-portfolio` Worker. Branch preview builds are disabled in Cloudflare.

The build command is:

```sh
CI=true npm test -- --watchAll=false --runInBand && CI=false npm run build
```

Cloudflare then runs `npx wrangler deploy`, using this directory's `wrangler.jsonc`. The AIS API and its D1 database are separate and are not deployed by this pipeline.

To confirm a release, check the Git build on the Worker's Deployments page and open the live site.
