sap.ui.define(
    ["sap/ui/core/mvc/Controller", "sap/m/MessageToast", "sap/m/MessageBox"],
    function (Controller, MessageToast, MessageBox) {
        "use strict";

        return Controller.extend("wizardapp.controller.View1", {
            onInit: function () {
                this._wizard = this.byId("wizard");
            },

            /* ----------------- STEP NAVIGATION ----------------- */
            onPreviousStep: function () {
                this._wizard.previousStep();
            },

            onWizardCompleted: function () {
                MessageToast.show("Wizard Completed! Submitting...");
            },

            /* ----------------- STEP 2 : Accept Terms ----------------- */
            onSelectTerms: function (oEvent) {
                const selected = oEvent.getParameter("selected");
                const step = this.byId("step2");
                step.setValidated(selected);
                if (selected) {
                    this._wizard.nextStep();
                }
            },

            /* ----------------- STEP 3 : Personal Info ----------------- */
            onStep3Validate: function () {
                const emailInput = this.byId("emailId");
                const cityInput = this.byId("cityId");
                const stateInput = this.byId("stateId");
                const email = emailInput.getValue().trim();
                const city = cityInput.getSelectedKey();
                const state = stateInput.getSelectedKey();
                let isValid = true;

                // ------------------------
                // Email Validation
                // ------------------------
                if (!email) {
                    emailInput.setValueState("Error");
                    emailInput.setValueStateText("Email is required");
                    isValid = false;
                } else if (!this._validateEmail(email)) {
                    emailInput.setValueState("Error");
                    emailInput.setValueStateText("Enter a valid email address");
                    isValid = false;
                } else {
                    emailInput.setValueState("None");
                }

                // ------------------------
                // City Validation
                // ------------------------
                if (city === "none") {
                    cityInput.setValueState("Error");
                    cityInput.setValueStateText("Select a city");
                    isValid = false;
                } else {
                    cityInput.setValueState("None");
                }

                if (state === "none") {
                    stateInput.setValueState("Error");
                    stateInput.setValueStateText("Select a state");
                    isValid = false;
                } else {
                    stateInput.setValueState("None");
                }

                // ------------------------
                // Final Step Validation
                // ------------------------
                this.byId("step3").setValidated(isValid);

                if (isValid) {
                    this._wizard.nextStep();
                }
            },

            _validateEmail: function (email) {
                return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
            },

            /* ----------------- STEP 4 : Skills ----------------- */
            onSkillsValidate: function () {
                const skills = this.byId("skillsId").getSelectedKeys();
                const languages = this.byId("languagesId").getSelectedKeys();
                const isValid = skills.length > 0 && languages.length > 0;
                const step = this.byId("skillsStep");
                step.setValidated(isValid);
                if (isValid) this._wizard.nextStep();
            },

            /* ----------------- STEP 5 : Education ----------------- */
            onEducationValidate: function () {
                const eduLevel = this.byId("educationLevel").getSelectedKey();
                const university = this.byId("university").getSelectedKey();
                const oUploader = this.byId("resumeUploader");
                const oFileInput = oUploader.getDomRef("fu");
                const file = oFileInput?.files?.[0];

                const isValid = eduLevel && university && file;
                this.byId("educationStep").setValidated(isValid);

                if (isValid) {
                    this._wizard.nextStep();
                }
            },

            /* ----------------- FINAL SUBMISSION ----------------- */
            onSubmitPress: function () {
                MessageBox.success("Application Submitted Successfully!");
            },

            /* ----------------- PREVIEW ----------------- */
            onWizardCompleted: function () {
                const name = this.byId("nameId").getValue().trim();
                const email = this.byId("emailId").getValue().trim();
                const mobile = this.byId("mobileId").getValue().trim();
                const city = this.byId("cityId").getSelectedKey();
                const state = this.byId("stateId").getSelectedKey();

                if (name.length < 6) {
                    MessageBox.error("Name must be at least 6 characters.");
                    return;
                }
                if (!this._validateEmail(email)) {
                    MessageBox.error("Please enter a valid email address.");
                    return;
                }
                if (!/^[0-9]{10}$/.test(mobile)) {
                    MessageBox.error("Mobile number must be exactly 10 digits.");
                    return;
                }
                if (!city) {
                    MessageBox.error("Please select your city.");
                    return;
                }
                if (!state) {
                    MessageBox.error("Please select your state.");
                    return;
                }
                const skills = this.byId("skillsId").getSelectedKeys();
                const languages = this.byId("languagesId").getSelectedKeys();

                if (skills.length === 0) {
                    MessageBox.error("Please select at least one technical skill.");
                    return;
                }
                if (languages.length === 0) {
                    MessageBox.error("Please select at least one language.");
                    return;
                }

                // --- EDUCATION VALIDATION ---
                const edu = this.byId("educationLevel").getSelectedKey();
                const university = this.byId("university").getSelectedKey();
                const oFileInput = this.byId("resumeUploader").getDomRef("fu");
                const file = oFileInput?.files?.[0];

                if (!edu) {
                    MessageBox.error("Please select education level.");
                    return;
                }
                if (!university) {
                    MessageBox.error("Please select university.");
                    return;
                }
                if (!file) {
                    MessageBox.error("Please upload your resume.");
                    return;
                }

                // --- PREPARE DATA FOR PREVIEW ---
                const oData = {
                    name,
                    email,
                    mobile,
                    city,
                    state,
                    skills: this.byId("skillsId").getSelectedItems().map((i) => i.getText()).join(", "),
                    languages: this.byId("languagesId").getSelectedItems().map((i) => i.getText()).join(", "),
                    education: this.byId("educationLevel").getSelectedItem().getText(),
                    university: this.byId("university").getSelectedItem().getText(),
                    resume: file.name,
                };

                const oModel = new sap.ui.model.json.JSONModel(oData);
                this.getView().setModel(oModel, "previewData");

                // --- OPEN PREVIEW DIALOG ---
                if (!this._previewDialog) {
                    this._previewDialog = sap.ui.xmlfragment(
                        this.getView().getId(),
                        "wizardapp.fragments.PreviewDialog",
                        this
                    );
                    this.getView().addDependent(this._previewDialog);
                }
                this._previewDialog.open();
            },

            onClosePreview: function () {
                this._previewDialog.close();
            },
            onNameLiveChange: function (oEvent) {
                const input = oEvent.getSource();
                let value = input.getValue();
                value = value.replace(/[^A-Za-z\s]/g, ""); // remove digits and special chars
                input.setValue(value);
                this.onStep3Validate(); // trigger validation
            },

            // Allow only numbers in Mobile
            onMobileLiveChange: function (oEvent) {
                const input = oEvent.getSource();
                let value = input.getValue();
                value = value.replace(/[^0-9]/g, ""); // remove letters and special chars
                input.setValue(value);
                this.onStep3Validate(); // trigger validation
            },
            onSwitchChange: function (oEvent) {
                const bState = oEvent.getParameter("state");
                const form = this.byId("personalForm");

                if (bState) {
                    const oData = {
                        name: "Jagadeesh",
                        mobile: "9876543210",
                        email: "jagadeesh@gmail.com",
                        city: "Hyderabad",
                        state: "TS"
                    };

                    const model = new sap.ui.model.json.JSONModel(oData);
                    this.getView().setModel(model, "formModel");

                    form.setVisible(true);

                    MessageToast.show("Form Loaded!");
                } else {
                    this.getView().setModel(null, "formModel");
                    form.setVisible(false);
                    MessageToast.show("Form Cleared!");
                     this.onStep3Validate(); 
                }
            }

        });
    }
);
