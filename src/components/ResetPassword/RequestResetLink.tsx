import Button from '@app/components/Common/Button';
import PageTitle from '@app/components/Common/PageTitle';
import EntryLayout from '@app/components/Layout/EntryLayout';
import { ArrowLeftIcon, EnvelopeIcon } from '@heroicons/react/24/solid';
import axios from 'axios';
import { Field, Form, Formik } from 'formik';
import Link from 'next/link';
import { useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import * as Yup from 'yup';

const messages = defineMessages({
  passwordreset: 'Password Reset',
  resetpassword: 'Reset your password',
  emailresetlink: 'Email Recovery Link',
  email: 'Email Address',
  validationemailrequired: 'You must provide a valid email address',
  gobacklogin: 'Return to Sign-In Page',
  requestresetlinksuccessmessage:
    'A password reset link will be sent to the provided email address if it is associated with a valid user.',
});

const ResetPassword = () => {
  const intl = useIntl();
  const [hasSubmitted, setSubmitted] = useState(false);

  const ResetSchema = Yup.object().shape({
    email: Yup.string()
      .email(intl.formatMessage(messages.validationemailrequired))
      .required(intl.formatMessage(messages.validationemailrequired)),
  });

  return (
    <>
      <PageTitle title={intl.formatMessage(messages.passwordreset)} />
      <EntryLayout title={intl.formatMessage(messages.resetpassword)}>
        {hasSubmitted ? (
          <>
            <p className="text-gray-300">
              {intl.formatMessage(messages.requestresetlinksuccessmessage)}
            </p>
            <span className="mt-6 flex">
              <Link href="/login" passHref>
                <Button as="a" buttonType="ghost">
                  <ArrowLeftIcon />
                  <span>{intl.formatMessage(messages.gobacklogin)}</span>
                </Button>
              </Link>
            </span>
          </>
        ) : (
          <Formik
            initialValues={{
              email: '',
            }}
            validationSchema={ResetSchema}
            onSubmit={async (values) => {
              const response = await axios.post(`/api/v1/auth/reset-password`, {
                email: values.email,
              });

              if (response.status === 200) {
                setSubmitted(true);
              }
            }}
          >
            {({ errors, touched, isSubmitting, isValid }) => {
              return (
                <Form>
                  <div>
                    <label htmlFor="email" className="text-label">
                      {intl.formatMessage(messages.email)}
                    </label>
                    <div className="mt-1 mb-2 sm:col-span-2 sm:mt-0">
                      <div className="form-input-field">
                        <Field
                          id="email"
                          name="email"
                          type="text"
                          inputMode="email"
                        />
                      </div>
                      {errors.email &&
                        touched.email &&
                        typeof errors.email === 'string' && (
                          <div className="error">{errors.email}</div>
                        )}
                    </div>
                  </div>
                  <div className="mt-6">
                    <div className="flex justify-end">
                      <span className="inline-flex">
                        <Button
                          buttonType="primary"
                          type="submit"
                          disabled={isSubmitting || !isValid}
                        >
                          <EnvelopeIcon />
                          <span>
                            {intl.formatMessage(messages.emailresetlink)}
                          </span>
                        </Button>
                      </span>
                    </div>
                  </div>
                </Form>
              );
            }}
          </Formik>
        )}
      </EntryLayout>
    </>
  );
};

export default ResetPassword;
