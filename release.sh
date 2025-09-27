#!/bin/sh

# Usage: ./release_frontend.sh <new_version>
VERSION=$1
if [ -z "$VERSION" ]; then
    echo "Usage: ./release_frontend.sh <new_version>"
    exit 1
fi

# Define the SSH connection details and remote paths
SSH_HOST="sy_prod"
REMOTE_DIR="~/sudoyantra"
DOCKER_COMPOSE_FILE="$REMOTE_DIR/docker-compose.yml"
FRONTEND_TAR="$REMOTE_DIR/images/sy_frontend.tar"

# Build the new frontend image with the given version
docker build -t sudoyantra/frontend:$VERSION .

# Save the frontend image to a tar file
docker save -o sy_frontend_$VERSION.tar sudoyantra/frontend:$VERSION

# Copy the tar file to the SSH server
scp sy_frontend_$VERSION.tar $SSH_HOST:$FRONTEND_TAR

# SSH into the server, load the image, update docker-compose.yml, and restart the frontend container
ssh $SSH_HOST << EOF
    # Remove ^M characters before running sed
    tr -d '\r' < $DOCKER_COMPOSE_FILE > tmp_file && mv tmp_file $DOCKER_COMPOSE_FILE
    
    # Load the new frontend image
    docker load -i $FRONTEND_TAR

    # Update docker-compose.yml with the new frontend version
    sed -i "s|sudoyantra/frontend:[^ ]*|sudoyantra/frontend:$VERSION|g" $DOCKER_COMPOSE_FILE

    # Recreate the frontend container with the updated image
    cd $REMOTE_DIR
    docker compose up -d --force-recreate frontend
EOF

# Clean up local tar file
rm sy_frontend_$VERSION.tar

echo "Frontend release $VERSION complete."
