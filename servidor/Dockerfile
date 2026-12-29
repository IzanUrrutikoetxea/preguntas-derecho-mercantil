FROM node:24.11-trixie-slim
WORKDIR /app
ENV NODE_ENV=production DATA_DIR=/data PORT=8010 LISTEN_HOST=0.0.0.0
COPY servidor.cjs ./
USER node
EXPOSE 8010
HEALTHCHECK --interval=30s --timeout=5s CMD node -e "fetch('http://127.0.0.1:8010/salud').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "--disable-warning=ExperimentalWarning", "servidor.cjs"]
