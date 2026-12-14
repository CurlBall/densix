#!/bin/bash

TIMESTAMP=$(date +%Y%m%d%H%M%S)

BACKUP_DIR="./"

mongodump --uri="$ATLAS_CLUSTER" --out="$BACKUP_DIR/backup_$TIMESTAMP"

mongorestore --uri="$AZURE_CLUSTER" --drop "$BACKUP_DIR/backup_$TIMESTAMP"