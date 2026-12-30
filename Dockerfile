FROM node:24-bookworm-slim
WORKDIR /app
RUN mkdir /data && chown node:node /data
COPY index.html server.mjs ./
COPY assets ./assets
ENV FLOW_HOST=0.0.0.0 FLOW_DIR=/data
USER node
EXPOSE 3000
CMD ["node","server.mjs"]
