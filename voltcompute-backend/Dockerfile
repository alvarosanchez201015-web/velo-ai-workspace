# Use Node.js LTS (Alpine) for smaller image size
FROM node:22-alpine

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
# A wildcard is used to ensure both package.json AND package-lock.json are copied
COPY package*.json ./

# Install production dependencies
RUN npm ci --only=production

# Copy app source
COPY . .

# Expose the API port
EXPOSE 3000

# Start the server
CMD [ "node", "server.js" ]
