# Easy Bridge without a window, for Linux, Raspberry Pi and CasaOS.
# Built from the same core package the Windows app updates itself with.
FROM node:24-bookworm-slim
ARG VERSION
LABEL org.opencontainers.image.title="Easy Bridge" \
      org.opencontainers.image.description="Smart home bridge for Apple Home and Matter, with its plugins built in" \
      org.opencontainers.image.source="https://github.com/Abdulazizruh/easy-bridge-releases" \
      org.opencontainers.image.licenses="LicenseRef-Proprietary" \
      org.opencontainers.image.version="${VERSION}"
COPY core-${VERSION}.zip /tmp/core.zip
RUN apt-get update \
 && apt-get install -y --no-install-recommends unzip ca-certificates tini \
 && mkdir -p /app \
 && unzip -q /tmp/core.zip -d /app/core \
 && cp /app/core/boot-headless.js /app/boot-headless.js \
 && rm /tmp/core.zip \
 && apt-get purge -y unzip && apt-get autoremove -y && rm -rf /var/lib/apt/lists/*
ENV EASYBRIDGE_ROOT=/data \
    EB_PORT=8585 \
    NODE_ENV=production
VOLUME /data
EXPOSE 8585
# Healthy while the page answers; CasaOS and monitors see a hung bridge.
HEALTHCHECK --interval=60s --timeout=10s --start-period=120s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:'+(process.env.EB_PORT||8585)+'/api/auth',(r)=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"
# The bridge restarts itself after an update from inside the app by exiting; the container's restart policy starts it again.
ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["node", "/app/boot-headless.js"]
