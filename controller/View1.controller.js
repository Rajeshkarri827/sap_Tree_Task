sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
], (Controller, JSONModel) => {
    "use strict";

    return Controller.extend("naruto.treetask.controller.View1", {
        onInit() {
            // 1. Load JSON file (path from index.html location)
            const oModel = new JSONModel();
            oModel.loadData("../model/data.json");  // <-- if your index.html is in webapp/

            oModel.attachRequestCompleted(() => {
                const data = oModel.getData();

                // 2. Create flattened list
                const flatList = [];
                this.flattenTree(data.trees, flatList);

                // 3. Store flat list INSIDE same model
                data.flat = flatList;
                oModel.setData(data);

                // 4. Attach as default model
                this.getView().setModel(oModel);
            });
        },

        // Helper: Flatten tree with indentation labels
        flattenTree(nodes, output, level = 0) {
            nodes.forEach(node => {
                const label = `${"--".repeat(level)} ${node.name}`.trim();

                // Leaf node (has id) → actual selectable item
                if (node.id) {
                    output.push({
                        id: node.id,
                        name: node.name,
                        label: label,
                        price: node.price,
                        desc: node.desc
                    });
                }

                // If the node has children → recurse
                if (node.children) {
                    this.flattenTree(node.children, output, level + 1);
                }
            });
        },

        // ComboBox selection handler
        onSelectItem(oEvent) {
            const key = oEvent.getSource().getSelectedKey();

            // Read flat list from DEFAULT model
            const oModel = this.getView().getModel();
            const flatData = oModel.getProperty("/flat") || [];

            const selected = flatData.find(item => String(item.id) === String(key));

            if (selected) {
                // Set 'selected' as a SEPARATE named model
                const oSelectedModel = new JSONModel(selected);
                this.getView().setModel(oSelectedModel, "selected");
            }
        }
    });
});
